export interface SummarizationRequest {
  content: string;
  title?: string;
}

export interface SummarizationResponse {
  summary: string;
}

export const generateSummary = async (
  request: SummarizationRequest
): Promise<SummarizationResponse> => {
  try {
    // Use the mock implementation for development
    const summary = await mockSummarizeAPI(request.content, request.title);
    return { summary };
  } catch (error) {
    console.error("Error generating summary:", error);

    // Fallback: Generate a simple summary
    const words = request.content.split(" ");
    const summaryLength = Math.min(
      50,
      Math.max(20, Math.floor(words.length * 0.1))
    );
    const summary = words.slice(0, summaryLength).join(" ") + "...";

    return { summary };
  }
};

// Mock API endpoint for development
export const mockSummarizeAPI = async (
  content: string,
  title?: string
): Promise<string> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Generate a simple summary
  const sentences = content.split(/[.!?]+/).filter((s) => s.trim().length > 10);
  const summarySentences = sentences.slice(0, 3);
  const summary = summarySentences.join(". ").trim() + ".";

  return summary;
};
