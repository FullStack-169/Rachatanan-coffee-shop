const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export class HttpError extends Error {
  constructor(status, problem) {
    super(problem.title || `HTTP Error ${status}`);
    this.status = status;
    this.problem = problem;
  }
}

async function readProblem(response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json") || contentType.includes("application/problem+json")) {
    return response.json();
  }
  return { title: await response.text() };
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const problem = await readProblem(response);
    throw new HttpError(response.status, problem);
  }

  return response.json();
}