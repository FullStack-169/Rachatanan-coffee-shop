export class ProblemError extends Error {
  constructor({ status, title, detail, type = "about:blank", errors = undefined }) {
    super(title);
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.type = type;
    this.errors = errors;
  }
}