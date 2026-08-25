> ### 📦 This tool now lives in **[clearbox](https://github.com/wedo911/clearbox)**
>
> It has been merged into a single toolkit with six sibling tools, sharing one design and one bilingual (EN/AR) interface.
>
> **→ Use it here: https://wedo911.github.io/clearbox/tools/password/**
>
> This repository stays up so existing links keep working, but development continues in clearbox.

---

# passclarity

Not another opaque strength-meter bar. Type a password and get the *exact*
reason it's guessable — a common-password match, a keyboard walk
("qwerty", "1qaz2wsx"), a dictionary word with a predictable suffix
("dragon2024"), a sequential or repeated run — the same categories a real
password-cracking tool checks first, long before it resorts to brute force.
Plus a passphrase generator with genuinely knowable (not estimated)
entropy. **Everything runs client-side.** Nothing you type is ever sent
anywhere; there is no backend at all.

**Live site:** https://wedo911.github.io/passclarity/

## Why

Most strength meters reward length and character-class variety even when
the underlying structure is completely predictable — `Password123!` scores
well on a naive meter and is one of the first few thousand things a
cracking tool tries. A meter that can't say *why* teaches nothing and
builds false confidence. passclarity always shows its work.

**Being cautious?** Don't type your real, current password into any
strength checker, including this one — the in-app banner says so up front.
Try a similar-but-not-identical string instead.

## How it works

Read the whole engine in one file: [`js/analyzer.mjs`](js/analyzer.mjs).

| Pattern | What it catches |
|---|---|
| `common_password` | exact match (and leetspeak-reversed match) against a curated list of very common passwords |
| `keyboard_walk` | runs of physically adjacent keys, including diagonal walks like `1qaz2wsx`, via a real key-coordinate model in [`js/keyboardAdjacency.mjs`](js/keyboardAdjacency.mjs) |
| `sequential_chars` | `abcd`, `1234`, and their reverses |
| `repeated_chars` | `aaaa`, `1111` |
| `word_plus_suffix` | a common word plus a short predictable numeric/symbol tail (`dragon2024`) |
| `year_pattern` | an embedded `19xx`/`20xx` year |
| `short_length` / `single_char_class` | the basics a naive meter *does* catch |

**No fake "time to crack."** That number depends entirely on assumptions
this tool has no way to know — attacker hardware, hashing algorithm,
salting — and stating one with false precision would be more misleading
than helpful. A separate, clearly-labeled "theoretical max entropy" figure
is shown (assuming pure randomness), explicitly caveated as an
overestimate whenever a real pattern was found.

### The passphrase generator

[`js/generator.mjs`](js/generator.mjs) builds passphrases from random
consonant-vowel-consonant syllables plus a digit and a symbol —
deliberately *not* from a dictionary word list. A hand-curated word list is
an easy place to introduce a silent bug (a duplicate quietly lowers real
entropy below the claimed figure, unnoticed unless you think to check for
it). Building from a small, fixed character set instead means the exact
search space — and therefore the exact entropy of what was generated — is
something the code can state with certainty. A test asserts every
generated passphrase is clean against the analyzer's own pattern list.

## Run it locally

Static site, no build step:

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Run the tests

```bash
node --test tests/analyzer.test.mjs tests/generator.test.mjs tests/keyboardAdjacency.test.mjs tests/commonPasswords.test.mjs
```

## Contributing

New weakness patterns, additional languages, and false-positive reports
are all welcome — open an issue or a PR against
[`js/analyzer.mjs`](js/analyzer.mjs).

## License

MIT — see [LICENSE](LICENSE).
