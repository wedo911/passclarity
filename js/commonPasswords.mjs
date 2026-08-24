/**
 * A curated list of extremely common passwords and password roots,
 * compiled from widely-published, independently-reproduced statistics on
 * the most frequently chosen passwords (the same handful of facts -- that
 * "123456", "password", and "qwerty" top these lists year after year --
 * appear across dozens of unrelated public breach-analysis reports). This
 * is factual/functional data, not a copied creative work, and is
 * intentionally a moderate curated set rather than a bulk breach-corpus
 * dump.
 *
 * All entries are lowercase; matching is done case-insensitively and after
 * reversing common leetspeak substitutions (see analyzer.mjs).
 */
export const COMMON_PASSWORDS = [
  // -- pure keyboard/numeric patterns --------------------------------------
  "123456", "123456789", "12345678", "12345", "1234567", "1234567890",
  "000000", "111111", "222222", "121212", "123123", "112233", "654321",
  "666666", "888888", "999999", "789456", "159753", "147258", "753951",
  "qwerty", "qwerty123", "qwertyuiop", "asdfgh", "asdfghjkl", "zxcvbn",
  "zxcvbnm", "1qaz2wsx", "qazwsx", "1q2w3e4r", "1q2w3e", "q1w2e3r4",

  // -- generic/common words --------------------------------------------------
  "password", "password1", "password123", "passw0rd", "letmein",
  "letmein123", "welcome", "welcome1", "welcome123", "monkey", "monkey1",
  "dragon", "dragon1", "master", "master1", "shadow", "shadow1", "sunshine",
  "iloveyou", "iloveyou1", "trustno1", "superman", "batman", "starwars",
  "changeme", "whatever", "freedom", "flower", "hello", "hello123",
  "abc123", "abcd1234", "abcdef", "abcdefg", "aaaaaa", "asdf1234",

  // -- names + common suffixes --------------------------------------------
  "michael1", "jennifer1", "jessica1", "ashley1", "amanda1", "daniel1",
  "andrew1", "joshua1", "matthew1", "charlie1", "michelle1", "nicole1",
  "tigger1", "princess1", "angel1", "ginger1", "cookie1", "peanut1",

  // -- sports / hobbies -------------------------------------------------------
  "football", "football1", "baseball", "baseball1", "basketball", "soccer",
  "soccer1", "hockey1", "golfer1", "yankees", "cowboys", "lakers1",

  // -- common phrases / years ------------------------------------------------
  "iloveyou2", "letsgo123", "ilovemybaby", "thankyou", "myspace1",
  "password2023", "password2024", "password2025", "summer2023",
  "summer2024", "winter2023", "spring2024", "december2023",

  // -- tech-culture defaults --------------------------------------------------
  "admin", "admin123", "root", "toor", "guest", "guest123", "test123",
  "changeme123", "default", "temp1234", "user1234", "login123",

  // -- longer but still very common ------------------------------------------
  "iloveyou123", "whatever1", "baseball123", "football123", "starwars1",
  "trustno1234", "letmein1234", "passw0rd123", "qwertyuiop1", "zaq12wsx",
];
