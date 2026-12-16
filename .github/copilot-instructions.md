<!-- rtk-instructions v2 -->

# RTK — Token-Optimized CLI

**rtk** is a CLI proxy that filters and compresses command outputs, cutting 60-90% of bash output.

## Rule

Prefix external programs with `rtk`:

```bash
# Instead of:              Use:
git status                 rtk git status
git log -10                rtk git log -10
cargo test                 rtk cargo test
docker ps                  rtk docker ps
kubectl get pods           rtk kubectl get pods
```

Do not prefix shell builtins or keywords — `test`, `[`, `read`, `cd`, `echo`,
`export`, `eval`, `source`, `printf`. Commands such as `test`, `read`, and
`env` also have RTK subcommands with different meanings; invoke the native
command directly when you need it.

## Meta commands (use directly)

```bash
rtk gain              # Token savings dashboard
rtk gain --history    # Per-command savings history
rtk discover          # Find missed rtk opportunities
rtk bypass <cmd>      # Run raw (no filtering) but track usage
```

<!-- /rtk-instructions -->

## Keep in sync with the sibling project

This project and nimakarimi97/dance (../dance) share the same architecture and tooling. When changing CI/deploy workflows, branch protection, Dependabot, ESLint or editor settings here, apply the equivalent change to the other project as well.

Required status checks on `main` use the bare job id with the GitHub Actions app (app_id 15368), not the display name like "Workflow / job". If you rename a required job, update branch protection in the same change.
