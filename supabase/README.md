# Supabase schema

Schema changes are applied to the live project (`enqqspuznecahtombgcn`, region `ap-southeast-1`) via
the Supabase MCP `apply_migration` tool during development. The files in `migrations/` are the
historical record of every migration applied so far, exported directly from the project's migration
history (`list_migrations`) — filenames and versions match exactly.

To stand up a new environment from scratch, apply these in order (oldest first) via the Supabase CLI
(`supabase db push`) or by re-running each file's SQL through the MCP `apply_migration` tool.

New changes: keep using `apply_migration` against the live project, then add the resulting SQL here
as a new `<version>_<name>.sql` file so the repo stays in sync with the database.
