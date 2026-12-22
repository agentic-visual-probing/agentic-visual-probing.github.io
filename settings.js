// What the live part shows. After a change here, open a pull request. Once it is merged, GitHub updates the page, which can
// take 10 to 20 minutes to reach viewers.
export const settings = {
  // The link to the stream, such as https://youtu.be/... Leave it empty while there is no video.
  // For Twitch: https://player.twitch.tv/?channel=YOUR-CHANNEL
  // For Cloudflare Stream: any link to the live input that starts with https://customer-
  video: "https://player.twitch.tv/?channel=agenticvisualprobing",
  // YouTube only shows live streams on other sites if the channel has "Advanced features". If it doesn't, change this to
  // false: the page then has a button that opens the stream on YouTube.
  player: true,
  // Where requests go. It only takes them from pages that it knows.
  queue: "https://lab-stream-queue.jlradford.workers.dev",
  // The AI model's usage policy says it isn't intended for under-18s. Only change this for another model.
  note: "You must be 18 or over to send a request. The AI's answers can be wrong.",
  examples: [
    "What is the nearest thing in the scene?",
    "Scan the board of tiles. What pattern do the light ones make?",
    "How far is the round mirror from the wall?",
  ],
};
