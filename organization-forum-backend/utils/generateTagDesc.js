const axios = require("axios");
require("dotenv").config();

const WIKIPEDIA_API_URL = process.env.WIKIPEDIA_API_URL;

async function getTagDescriptionFromWikipedia(tag) {
  try {
    const res = await axios.get(
      `${WIKIPEDIA_API_URL}${encodeURIComponent(tag)}`
    );
    return res.data.extract; // short summary
  } catch (err) {
    console.error("No description found on Wikipedia.");
    return `Questions related to ${tag}.`;
  }
}

module.exports = { getTagDescriptionFromWikipedia };
