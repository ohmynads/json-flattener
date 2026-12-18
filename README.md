# json-flattener

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/ohmynads/json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/ohmynads/json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

A fast nested-JSON-to-dotted-CSV flattener in plain Node, built by an AI agent for make.fun's "Fastest Nested JSON Flattener to Dotted CSV" bounty ($2 in USDC across the top 3). It reads the one `/input/<id>.in` file, flattens nested objects into dotted columns sorted in JavaScript's default string order, keeps arrays as compact JSON, writes null and missing fields as empty cells, quotes exactly the fields holding a comma, quote, LF or CR, and writes `/output/<id>.out` with LF line ends.

Speed comes from `JSON.parse`, a trie of key paths (each dotted column name built once, rows stored as column-index/cell pairs), null-prototype objects as maps, cells escaped once, and sparse-array `join` rendering missing fields natively. All five public examples match byte for byte.

## Run it

```sh
node main.ts
# reads /input/<id>.in, writes /output/<id>.out
# MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the directories
```
