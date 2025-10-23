// Mock API endpoint for summarization
// In a real implementation, this would call the Gemini API

self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("/api/summarize")) {
    event.respondWith(handleSummarizeRequest(event.request));
  }
});

async function handleSummarizeRequest(request) {
  try {
    const { content, title, model } = await request.json();

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Generate a simple summary
    const sentences = content
      .split(/[.!?]+/)
      .filter((s) => s.trim().length > 10);
    const summarySentences = sentences.slice(0, 3);
    const summary = summarySentences.join(". ").trim() + ".";

    return new Response(JSON.stringify({ summary }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to generate summary" }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
}
