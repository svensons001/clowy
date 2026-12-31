---
name: ventoy-udf-data-image
version: 1.0.0
description: Build a UDF data image for files over 4GB and copy it onto a Ventoy stick; verify counts and hashes.
---
When a data directory contains files over 4 GiB, do not use ISO 9660; build a UDF image instead.

- Size the image to staging size plus roughly 2% headroom (`truncate -s`), then `mkudffs` it.
- Put `--utf8` first in the `mkudffs` invocation, then `--media-type`, `--blocksize`, etc.; otherwise mkudffs errors out (`--utf8 must be specified as first argument`).
- Run loop setup, mount, and rsync inside the privileged container that has the required tools in PATH; do not assume a host shell can see /usr/sbin/losetup. Mount read-only afterwards and compare file counts and total size before trusting the image.
- Write a `.sha256` next to the image.
- Copy the image to the Ventoy exFAT partition, `sync`, and verify SHA256 on the stick.
- For safety: only operate on the confirmed device (by ATA model and size), `sync` after copy, and report mismatches without continuing.
