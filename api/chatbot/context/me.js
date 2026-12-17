import { chat } from '../../../server/chat.js'

export default function handler(req,res) {
  return chat(req,res,'GET')
}
