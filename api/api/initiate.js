
import payHandler from "./pay.js";

export default async function handler(req, res) {
  return payHandler(req, res);
}
