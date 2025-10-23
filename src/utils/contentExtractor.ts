import axios from "axios";
import * as cheerio from "cheerio";
import * as pdfjsLib from "pdfjs-dist";

export interface ExtractedContent {
  title: string;
  content: string;
  url?: string;
}

export const extractWebContent = async (
  url: string
): Promise<ExtractedContent> => {
  try {
    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    // Remove unwanted elements
    $(
      "script, style, nav, header, footer, aside, .advertisement, .ads, .sidebar"
    ).remove();

    // Try to find the main content
    let content = "";
    let title = "";

    // Get title
    title = $("title").text().trim() || $("h1").first().text().trim();

    // Try different selectors for main content
    const contentSelectors = [
      "article",
      ".article-content",
      ".post-content",
      ".entry-content",
      "main",
      ".content",
      "#content",
      ".main-content",
    ];

    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        content = element.text().trim();
        break;
      }
    }

    // Fallback to body if no specific content found
    if (!content) {
      content = $("body").text().trim();
    }

    // Clean up the content
    content = content
      .replace(/\s+/g, " ")
      .replace(/\n\s*\n/g, "\n")
      .trim();

    return {
      title: title || "Untitled",
      content,
      url,
    };
  } catch (error) {
    console.error("Error extracting web content:", error);
    throw new Error("Failed to extract content from URL");
  }
};

export const extractPDFContent = async (
  file: File
): Promise<ExtractedContent> => {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Load the PDF document
    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let fullText = "";

    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      // Combine all text items from the page
      const pageText = textContent.items.map((item: any) => item.str).join(" ");

      fullText += pageText + "\n";
    }

    return {
      title: file.name.replace(".pdf", ""),
      content: fullText.trim(),
    };
  } catch (error) {
    console.error("Error extracting PDF content:", error);
    throw new Error("Failed to extract content from PDF");
  }
};
