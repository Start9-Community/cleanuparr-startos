# Updating Cleanuparr

## Determining the upstream version

Read the latest stable [upstream release](https://github.com/Cleanuparr/Cleanuparr/releases/latest) and strip the leading `v` for the image tag.

```sh
tag=$(gh release view --repo Cleanuparr/Cleanuparr --json tagName --jq '.tagName | ltrimstr("v")')
docker buildx imagetools inspect "ghcr.io/cleanuparr/cleanuparr:$tag"
```

## Applying the bump

Confirm that the index lists Linux amd64 and arm64 images. In `startos/manifest/index.ts`, update `images.cleanuparr.source.dockerTag`. Use the exact tag followed by `@` and the top-level index digest from the corresponding command. Each architecture has its own child digest, which cannot represent the full index.
