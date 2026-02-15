# ES.EXE 1.1.0.27 Support Documentation

This document contains the local help text and instructions for `es.exe` as provided by the user on 2026-02-12. This serves as the source of truth for surgical search operations in this environment.

## Usage

`es.exe [options] search text`

## Key Surgical Options

- `-path <path>`: Search for subfolders and files in a specific path.
- `/ad`: Folders only.
- `/a-d`: Files only.
- `-regex <search>`: Search using regular expressions.
- `-csv` / `-export-csv <out.csv>`: Export results for machine parsing.

## Search Syntax Examples

- `ES Everything ext:exe;ini`
- `ES -path C:\Users\jsgor mcp.json`

---
*Refer to the full help text in conversation logs for specific color, sort, and display flags.*
