const API_URL = "http://localhost:5000/api/send_query";

export type Citation = {
  chunkId: string;
  content: string;
  metadata: Record<string, unknown>;
};

type SendQueryResponse = {
  response: {
    answer: string;
    citationIds: string[];
    citations: Citation[];
  };
};

export const sendQuery = async (query: string | undefined): Promise<SendQueryResponse> => {
  const normalizedQuery = query?.trim();


  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: normalizedQuery ? JSON.stringify({query: normalizedQuery}) : undefined,
  });
  const result = await response.json();
  console.log(result);

  //   typeof result === "object" &&
  //   result !== null &&
  //   "response" in result &&
  //   typeof result.response === "string"
  //     ? result.response
  //     : undefined;

  if (!response.ok) {
    throw new Error(`Request failed (${response.status}).`);
  }

  
  return result;
};