// This file defines a custom error class for HTTP errors, along with helper functions to create specific types of errors (bad request and not found)
export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export const badRequest = (message) => new HttpError(400, message)
export const notFound = (message) => new HttpError(404, message)

const OBJECT_ID = /^[0-9a-fA-F]{24}$/
export function checkId(id) {
  if (!OBJECT_ID.test(id)) throw badRequest('That id is not valid.')
}