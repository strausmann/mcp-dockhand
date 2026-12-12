# MCP-Dockhand Changelog

All notable changes to **MCP-Dockhand** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.22.0](https://github.com/strausmann/mcp-dockhand/compare/v1.21.0...v1.22.0) (2026-12-12)

### Features

* **security:** native HTTPS via MCP_TLS_CERT_FILE / MCP_TLS_KEY_FILE ([#360](https://github.com/strausmann/mcp-dockhand/issues/360)) ([b03f69a](https://github.com/strausmann/mcp-dockhand/commit/b03f69a566f7097e115c687b5b48840382c7ff4e))
* **tools:** cover Dockhand 1.0.60-1.0.61 (pin to v1.0.61) ([#359](https://github.com/strausmann/mcp-dockhand/issues/359)) ([94d2d87](https://github.com/strausmann/mcp-dockhand/commit/94d2d874597fa60e9ea16a30971013e09b1a63b6)), references [#354](https://github.com/strausmann/mcp-dockhand/issues/354)

### Bug Fixes

* **security:** reject dot segments in path parameters ([#348](https://github.com/strausmann/mcp-dockhand/issues/348)) ([eee47cf](https://github.com/strausmann/mcp-dockhand/commit/eee47cfe7c6fafc6889f2b3c9c6c7f4c112fb791))

## [1.21.0](https://github.com/strausmann/mcp-dockhand/compare/v1.20.0...v1.21.0) (2026-11-25)

### Features

* **tools:** read-only mode and tool allow/deny filter ([#318](https://github.com/strausmann/mcp-dockhand/issues/318)) ([2ceeeb0](https://github.com/strausmann/mcp-dockhand/commit/2ceeeb057558cdf002b4ae6d2903b74c3f6199d0)), closes [#254](https://github.com/strausmann/mcp-dockhand/issues/254)

### Bug Fixes

* **deps:** patch body-parser, undici and minimatch advisories ([#347](https://github.com/strausmann/mcp-dockhand/issues/347)) ([34a816d](https://github.com/strausmann/mcp-dockhand/commit/34a816d0bed656d668b3fe5ee63b5b6bf8745c1d))

## [1.20.0](https://github.com/strausmann/mcp-dockhand/compare/v1.19.1...v1.20.0) (2026-11-24)

### Features

* **tools:** cover the endpoints and optional fields added in Dockhand 1.0.55-1.0.59 ([6617f96](https://github.com/strausmann/mcp-dockhand/commit/6617f969c1b7f8b006ffa7586b43c2a13bce248c)), references [#340](https://github.com/strausmann/mcp-dockhand/issues/340)

### Bug Fixes

* **tools:** state the real scope and side effects of the 1.0.59 tool descriptions ([a0efac4](https://github.com/strausmann/mcp-dockhand/commit/a0efac44a188ce9a322265991b504bd05c14d713)), references [#340](https://github.com/strausmann/mcp-dockhand/issues/340)

### Documentation

* **api:** regenerate coverage and body-contract report for the 1.0.59 tools ([1e4876e](https://github.com/strausmann/mcp-dockhand/commit/1e4876ef55d6e6838aec83833337dd8467afafdb)), references [#340](https://github.com/strausmann/mcp-dockhand/issues/340)

## [1.19.1](https://github.com/strausmann/mcp-dockhand/compare/v1.19.0...v1.19.1) (2026-11-24)

### Bug Fixes

* **git-stacks:** describe get_git_stack_webhook and get_git_webhook as the triggers they are ([011a325](https://github.com/strausmann/mcp-dockhand/commit/011a3255d6835c90fddd5cd61668bfcc0e7fdfc7)), closes [#317](https://github.com/strausmann/mcp-dockhand/issues/317)
* **git-stacks:** keep webhook-secret redaction off user-keyed maps and keep __proto__ keys ([7a2163c](https://github.com/strausmann/mcp-dockhand/commit/7a2163c1c8421529e923c112606eb64a59a9103a)), references [#326](https://github.com/strausmann/mcp-dockhand/issues/326)
* **git-stacks:** never return stored webhook secrets from git stack and repository tools ([9f58c7c](https://github.com/strausmann/mcp-dockhand/commit/9f58c7c90ee6070292b082035e10d54f051f802b)), closes [#326](https://github.com/strausmann/mcp-dockhand/issues/326)
* **git-stacks:** put the read tool first in webhook trigger descriptions ([d0c6054](https://github.com/strausmann/mcp-dockhand/commit/d0c6054637a1ae2071c39aa13f6b7f04a65eefa4)), references [#317](https://github.com/strausmann/mcp-dockhand/issues/317)
* **git-stacks:** redact webhook secrets at every depth and from every git tool ([ea6a626](https://github.com/strausmann/mcp-dockhand/commit/ea6a6265c3c36792099dad5d0f3821808c1e2b67)), references [#326](https://github.com/strausmann/mcp-dockhand/issues/326)

## [1.19.0](https://github.com/strausmann/mcp-dockhand/compare/v1.18.1...v1.19.0) (2026-10-23)

### Features

* **auth:** support DOCKHAND_API_TOKEN bearer auth ([18089be](https://github.com/strausmann/mcp-dockhand/commit/18089bed0e641adb4cec296c28d6a7c01f27a5f9))
* **tools:** add Dockhand 1.0.54 report, stack-stats and release-age tools ([2ba57fb](https://github.com/strausmann/mcp-dockhand/commit/2ba57fbb603e414ec5a29ded827bf1fd24fb3d5f)), closes [#299](https://github.com/strausmann/mcp-dockhand/issues/299) [#300](https://github.com/strausmann/mcp-dockhand/issues/300) [#301](https://github.com/strausmann/mcp-dockhand/issues/301)
* **tools:** add get_job and cancel_job for background jobs ([3a993d4](https://github.com/strausmann/mcp-dockhand/commit/3a993d4aa5bf3d4738b29552e03e49c95f1c8263))

### Bug Fixes

* **auth:** harden API token mode ([c3606aa](https://github.com/strausmann/mcp-dockhand/commit/c3606aa8c7808f120a952e87aed3537f32454319)), closes [#311](https://github.com/strausmann/mcp-dockhand/issues/311)
* **auth:** scope the navigation token-mode note to per-user settings ([e5fa7e7](https://github.com/strausmann/mcp-dockhand/commit/e5fa7e71cb242b0c1900022f98e7c8736496a52a))
* **containers:** send CreateContainerOptions field names from create_container ([4d0cd85](https://github.com/strausmann/mcp-dockhand/commit/4d0cd8528129b8dae8d5a62ff3758070d367f8af))
* **containers:** type create_container ports and restart policy, merge bind aliases ([5e042a8](https://github.com/strausmann/mcp-dockhand/commit/5e042a8ad9b337d5b0f4292063ccc768f160e081)), closes [#307](https://github.com/strausmann/mcp-dockhand/issues/307)
* **deps:** add vite as devDependency for vitest 5 ([ec792b5](https://github.com/strausmann/mcp-dockhand/commit/ec792b5d767b80e684b7c022a76c9238968d79c9)), closes [#305](https://github.com/strausmann/mcp-dockhand/issues/305)
* **deps:** apply npm audit fixes within existing ranges ([bdf02d2](https://github.com/strausmann/mcp-dockhand/commit/bdf02d261c6da5a90d0fd756710a938022d9cde8)), closes [#315](https://github.com/strausmann/mcp-dockhand/issues/315)
* **release:** only accept complete handles in Thanks: trailers ([06f814b](https://github.com/strausmann/mcp-dockhand/commit/06f814b41b4c546898d6122af32ee9f18a3c5ed0))
* **tools:** document cooperative cancel, cumulative lines and job TTL ([0bb5417](https://github.com/strausmann/mcp-dockhand/commit/0bb5417cc5b5db9a5301e0e5bdecba6a34c28880)), closes [#309](https://github.com/strausmann/mcp-dockhand/issues/309)

### Documentation

* **api:** regenerate coverage, endpoint map and body-contract report for v1.0.54 ([68825fc](https://github.com/strausmann/mcp-dockhand/commit/68825fc54fe939f62550467e654e7d1cec2ea5f1)), closes [#303](https://github.com/strausmann/mcp-dockhand/issues/303)


### Contributors

Thanks to @cbrostrom and @terafin for contributing to this release.

## [1.18.1](https://github.com/strausmann/mcp-dockhand/compare/v1.18.0...v1.18.1) (2026-10-04)

### Bug Fixes

* **tools:** return image and volume exports as base64 instead of corrupting them ([47ace54](https://github.com/strausmann/mcp-dockhand/commit/47ace5493a1a5ea903143f8bdd427bee73fee7d6)), references [#279](https://github.com/strausmann/mcp-dockhand/issues/279)

## [1.18.0](https://github.com/strausmann/mcp-dockhand/compare/v1.17.0...v1.18.0) (2026-10-04)

### Features

* **tools:** add default secret provider and snapshot batch-delete tools ([7c637ea](https://github.com/strausmann/mcp-dockhand/commit/7c637ea44d9fb4a9d6c59b5a0ddcedc729683165))
* **tools:** add Dockhand 1.0.51 contract params to four existing tools ([ae23e76](https://github.com/strausmann/mcp-dockhand/commit/ae23e76f4b76095a03c227ed2f94f273ab388088))
* **tools:** add Dockhand tag management tools (Dockhand 1.0.51) ([ac4ff0f](https://github.com/strausmann/mcp-dockhand/commit/ac4ff0f81e9bc4a729ad76b7e59cfc08bed69765))
* **tools:** add environment-order and tag-order preference tools (Dockhand 1.0.51) ([d3d693e](https://github.com/strausmann/mcp-dockhand/commit/d3d693ed3cb0fa150c1e83dcc1fceb91298253ea))
* **tools:** add owner and deploy-control params to v1.0.51 stack/file tools ([dbb325b](https://github.com/strausmann/mcp-dockhand/commit/dbb325bf2ee6e5419011d5d55e1fca8b88cabb50))
* **tools:** add stack deploy history tools (Dockhand 1.0.51) ([e43de28](https://github.com/strausmann/mcp-dockhand/commit/e43de285a4c996a6eb6db66d08464d3079797881))
* **tools:** add synchronous container exec and file chown tools (Dockhand 1.0.51) ([df616a9](https://github.com/strausmann/mcp-dockhand/commit/df616a9dba0e693204ed63cb63aa4618d43434b9))

### Bug Fixes

* **tools:** allow clearing a tag icon via update_tag ([02cb77d](https://github.com/strausmann/mcp-dockhand/commit/02cb77d94a7fce1c92fe5480961fe7ac072e7257))
* **tools:** tighten 1.0.51 input validation and flag deploy-log secrets ([3789aa2](https://github.com/strausmann/mcp-dockhand/commit/3789aa2ab785b06c69f687956e483a018e2005b6))
* **tools:** tighten remaining 1.0.51 schema validation (review round 2) ([48b9564](https://github.com/strausmann/mcp-dockhand/commit/48b956446926a4f8fbc00870b7fe96210f123fae)), references [#280](https://github.com/strausmann/mcp-dockhand/issues/280)

### Documentation

* **api:** regenerate body-contract report for 1.0.51 tool set ([529207e](https://github.com/strausmann/mcp-dockhand/commit/529207ec082743ce130999ecdd38e458d33d68f9))

## [1.17.0](https://github.com/strausmann/mcp-dockhand/compare/v1.16.0...v1.17.0) (2026-09-07)

### Features

* **api:** derive routes/query from the single openapi spec ([c3e4973](https://github.com/strausmann/mcp-dockhand/commit/c3e49733508be190ecd3ffa2e81ed55e265cd675))
* **client:** add postRawBody for raw binary POST request bodies ([2dd7354](https://github.com/strausmann/mcp-dockhand/commit/2dd7354a3ad3bd6b55fce045f69cde405c6a88b1))
* **tools:** add download_backup_snapshot_file (binary download=1 variant of dump) ([0fe4695](https://github.com/strausmann/mcp-dockhand/commit/0fe4695379ad5be14a2b978e814c504c9728ba4e)), references [#247](https://github.com/strausmann/mcp-dockhand/issues/247)
* **tools:** add icon management tools ([bd94d2f](https://github.com/strausmann/mcp-dockhand/commit/bd94d2f83f0eb1144c61ebcdcad3169619a1bc25))
* **tools:** wrap audit log and container introspection endpoints ([ff5607a](https://github.com/strausmann/mcp-dockhand/commit/ff5607a6fa66ca1526aa0e065b928741a1627914))
* **tools:** wrap backup config endpoints ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([16c2708](https://github.com/strausmann/mcp-dockhand/commit/16c2708f83c61459b9a9377ff48fe0adc3be1960))
* **tools:** wrap backup destination endpoints ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([2e8537e](https://github.com/strausmann/mcp-dockhand/commit/2e8537ef0d49fd811bd656bc02e2d09d970c490c))
* **tools:** wrap backup restore endpoints ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([0607273](https://github.com/strausmann/mcp-dockhand/commit/060727376035f88e1658e7ed76278c29e8764aa8))
* **tools:** wrap backup snapshot + instance endpoints ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([9542fe0](https://github.com/strausmann/mcp-dockhand/commit/9542fe0150ab586fc42568dbaa3d84136bc84f8d))
* **tools:** wrap backup stack-path probes ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([a9d4489](https://github.com/strausmann/mcp-dockhand/commit/a9d44893c68b1e32ca84108b5d557985a95d4af1))
* **tools:** wrap git remote branch listing and openapi spec endpoints ([b6eedbb](https://github.com/strausmann/mcp-dockhand/commit/b6eedbbaeabc05e0a4ed7adb0feb8accf8aad346))
* **tools:** wrap load_image using the raw-body POST client method ([9a47f7c](https://github.com/strausmann/mcp-dockhand/commit/9a47f7ce05a3d7ab7d3816183529dc0d4a4cb43b))

### Bug Fixes

* **api:** bound and make the /mcp JSON body limit configurable ([b95fdb2](https://github.com/strausmann/mcp-dockhand/commit/b95fdb28a464f69733028273fcba47b7aa820736)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **api:** cap request-body ceiling at Node's max string length ([b594483](https://github.com/strausmann/mcp-dockhand/commit/b594483bc9f17df88623a9cce61ca204b8b869f7)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **api:** reject malformed MCP_MAX_REQUEST_BODY_BYTES instead of misparsing it ([f5a9cbf](https://github.com/strausmann/mcp-dockhand/commit/f5a9cbf367d83b6f7d2bffb2050d60581e939c97)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **api:** strip env query param in route deriver for schema parity ([dc01814](https://github.com/strausmann/mcp-dockhand/commit/dc018143ea5563882e846cd9a8860438220ab96a))
* **api:** treat postfix ++/-- as value-end so a following slash is division ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([fb16d6c](https://github.com/strausmann/mcp-dockhand/commit/fb16d6c410e694acd69bb5d5813a6f157b4dd404)), references [#246](https://github.com/strausmann/mcp-dockhand/issues/246)
* **ci:** skip drift-bump push when bump PR already open + document annotation-as-contract ([#226](https://github.com/strausmann/mcp-dockhand/issues/226)) ([2eea428](https://github.com/strausmann/mcp-dockhand/commit/2eea42892177bf95bd94021bc038d68c81501f19)), references [#222](https://github.com/strausmann/mcp-dockhand/issues/222)
* **deps:** update dependency pino to v10 ([e968fb2](https://github.com/strausmann/mcp-dockhand/commit/e968fb25448aaf0714d841638c8bea1b02544c55))
* **security:** parse /mcp bodies only after the Host/Origin and bearer guards ([21005d2](https://github.com/strausmann/mcp-dockhand/commit/21005d2bbc5de3b4ef0696ebc9fd50e27322d67e)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **tools:** enforce list_git_remote_branches' repositoryId/url contract ([4b0f15d](https://github.com/strausmann/mcp-dockhand/commit/4b0f15dba3554676d49c5db65848afb3dc6a24c0)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **tools:** record list_git_remote_branches validation failures as errors ([5f5f991](https://github.com/strausmann/mcp-dockhand/commit/5f5f991ead78eb6db5d2fcd1f40a01a0b1559ab4)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **tools:** reject supplying both icon and image in set_*_icon ([7dfe163](https://github.com/strausmann/mcp-dockhand/commit/7dfe1632cbf1ef4d9dbbfe2d2fe2bb6effd83df2)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **tools:** require icon or image in set_container_icon/set_stack_icon ([f371edb](https://github.com/strausmann/mcp-dockhand/commit/f371edbdad7abd89993db7dee4138b9af1882695)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)

### Code Refactoring

* **api:** consumers read routes/query from the single openapi source ([8e1fa79](https://github.com/strausmann/mcp-dockhand/commit/8e1fa79857fd6f7bf2d931f8b7b4c1509d4bf61c))
* **tools:** address whole-branch review nits ([#202](https://github.com/strausmann/mcp-dockhand/issues/202)) ([74ba146](https://github.com/strausmann/mcp-dockhand/commit/74ba146f80368f4444e336bc4c6321def26d61ea))

### Documentation

* **api:** expose MCP_MAX_REQUEST_BODY_BYTES to Compose deployments ([19ba5d3](https://github.com/strausmann/mcp-dockhand/commit/19ba5d3570d2409ff760080eda46771fb228ea08)), references [#251](https://github.com/strausmann/mcp-dockhand/issues/251)
* **api:** refresh two stale comments after spec-source consolidation ([#226](https://github.com/strausmann/mcp-dockhand/issues/226)) ([d94e783](https://github.com/strausmann/mcp-dockhand/commit/d94e78314725a13d256677b5477d40df3ae2859d))
* **api:** regenerate body-contract report after git-stacks line shift ([9c874da](https://github.com/strausmann/mcp-dockhand/commit/9c874dad816723dbd298711e81424308b6b9efa9))
* **api:** regenerate coverage.md against main's newer OpenAPI pin ([a32b2a5](https://github.com/strausmann/mcp-dockhand/commit/a32b2a532e9e4a8d7d88182a50abc9531b4e80ac)), references [#222](https://github.com/strausmann/mcp-dockhand/issues/222)
* **api:** single-source spec + drift-bump model ([149d326](https://github.com/strausmann/mcp-dockhand/commit/149d326c9102de0174d3f2ab57058a65959ad628))
* **tools:** preview_backup_restore now needs backups:view, not manage ([e084e8d](https://github.com/strausmann/mcp-dockhand/commit/e084e8d9966a70eb320697b3df03d1fd598d9e4f))

### CI/CD

* **api:** make the body-contract gate a hard PR gate ([728e9a3](https://github.com/strausmann/mcp-dockhand/commit/728e9a3c578977986b9c62cca20f2d965253e085)), references [#222](https://github.com/strausmann/mcp-dockhand/issues/222)
* **api:** scheduled drift-bump PR toward upstream main ([26e8a00](https://github.com/strausmann/mcp-dockhand/commit/26e8a00e3850662baee32fecc312f623f985bae8)), references [#222](https://github.com/strausmann/mcp-dockhand/issues/222)

## [1.16.0](https://github.com/strausmann/mcp-dockhand/compare/v1.15.2...v1.16.0) (2026-09-06)

### Features

* **tools:** add get/update semver settings ([#227](https://github.com/strausmann/mcp-dockhand/issues/227)) ([f433b3a](https://github.com/strausmann/mcp-dockhand/commit/f433b3aa6f77b654b2f525c3210f3083b225a9d5)), references [#242](https://github.com/strausmann/mcp-dockhand/issues/242)
* **tools:** add validate_stack_compose ([#230](https://github.com/strausmann/mcp-dockhand/issues/230)) ([549f82c](https://github.com/strausmann/mcp-dockhand/commit/549f82cb29efaf8c1d21950e3d2168c7ba4ef5f3))

### Bug Fixes

* **stacks:** fix replace-mode git routing, secret count, summary baseline ([#231](https://github.com/strausmann/mcp-dockhand/issues/231)) ([e118649](https://github.com/strausmann/mcp-dockhand/commit/e1186494e9a7d5df477313727d892e321f1a66a8)), references [#243](https://github.com/strausmann/mcp-dockhand/issues/243) [227/#230](https://github.com/strausmann/mcp-dockhand/issues/230)
* **stacks:** guard malformed env response in merge mode too ([e6a58f1](https://github.com/strausmann/mcp-dockhand/commit/e6a58f1833bb3520d0069603fb40bb0384241b9e))
* **stacks:** guard malformed GET /env response in replace-mode git routing ([#244](https://github.com/strausmann/mcp-dockhand/issues/244)) ([f298522](https://github.com/strausmann/mcp-dockhand/commit/f2985228dc90aee5a27887a7115f598ef70dd091)), references [Issue-#196](https://github.com/Issue-/issues/196)
* **stacks:** translate a 403 on GET /api/stacks/sources into an actionable message ([#231](https://github.com/strausmann/mcp-dockhand/issues/231)) ([86837ed](https://github.com/strausmann/mcp-dockhand/commit/86837ed9b4674c0d65fbd5aa2bc1c4f55bab3b73)), references [#243](https://github.com/strausmann/mcp-dockhand/issues/243)
* **stacks:** update_stack_env preserves ALL untouched DB rows on git stacks ([#231](https://github.com/strausmann/mcp-dockhand/issues/231)) ([9430c89](https://github.com/strausmann/mcp-dockhand/commit/9430c89b656120af51b9fc033798a60ba24496a1))
* **stacks:** validate sourceType record and fix empty-merge summary on git stacks ([#231](https://github.com/strausmann/mcp-dockhand/issues/231)) ([f6a53fe](https://github.com/strausmann/mcp-dockhand/commit/f6a53fe7a7b0d35d55638e6c11921304e094f728)), references [#243](https://github.com/strausmann/mcp-dockhand/issues/243) [Issue-#196](https://github.com/Issue-/issues/196)
* **system:** get_prometheus_metrics calls /metrics not stale /api/metrics ([#234](https://github.com/strausmann/mcp-dockhand/issues/234)) ([4976101](https://github.com/strausmann/mcp-dockhand/commit/49761014248ecee29a5b4ab5f0c04cc32d561dc7)), references [#242](https://github.com/strausmann/mcp-dockhand/issues/242)

### Documentation

* **api:** update API coverage report (automated) ([8d1be3d](https://github.com/strausmann/mcp-dockhand/commit/8d1be3daed4a56083042de1bb274664dcfa7b667))
* **tools:** fix wrong permission claim in update_stack_env description ([#231](https://github.com/strausmann/mcp-dockhand/issues/231)) ([729590b](https://github.com/strausmann/mcp-dockhand/commit/729590be0cd2eda85f50b996ab2e8093a3b4a56e))

### CI/CD

* **api:** auto-track MISSING_TOOL coverage gaps in a self-healing issue ([#227](https://github.com/strausmann/mcp-dockhand/issues/227)) ([6bbc900](https://github.com/strausmann/mcp-dockhand/commit/6bbc90019025a080a6a608aca7544c678860c394)), references [#243](https://github.com/strausmann/mcp-dockhand/issues/243) [#60](https://github.com/strausmann/mcp-dockhand/issues/60) [#165](https://github.com/strausmann/mcp-dockhand/issues/165)

## [1.15.2](https://github.com/strausmann/mcp-dockhand/compare/v1.15.1...v1.15.2) (2026-08-27)

### Bug Fixes

* **environments:** stop leaking hawserToken and tlsKey in environment responses ([#233](https://github.com/strausmann/mcp-dockhand/issues/233)) ([bac0e73](https://github.com/strausmann/mcp-dockhand/commit/bac0e73dfa12c8b76cfeea229026da039e91d6be)), references [#232](https://github.com/strausmann/mcp-dockhand/issues/232)

### Documentation

* **api:** update API coverage report (automated) ([5399c7c](https://github.com/strausmann/mcp-dockhand/commit/5399c7c6c99cacdb7fd282b089e422c31a18b4bb))
* **api:** update API coverage report (automated) ([f12d4aa](https://github.com/strausmann/mcp-dockhand/commit/f12d4aa892e993baafc792ad168eeced4d043d22))
* **api:** update API coverage report (automated) ([2c01d4d](https://github.com/strausmann/mcp-dockhand/commit/2c01d4d71afe1299f276b5089f2f75a0008de561))

## [1.15.1](https://github.com/strausmann/mcp-dockhand/compare/v1.15.0...v1.15.1) (2026-08-20)

### Bug Fixes

* **client:** derive each request's own route template in the debug log ([#219](https://github.com/strausmann/mcp-dockhand/issues/219)) ([98629c0](https://github.com/strausmann/mcp-dockhand/commit/98629c0b07aaf691e63715263082a326bc2a9dde)), closes [#214](https://github.com/strausmann/mcp-dockhand/issues/214), references [#214](https://github.com/strausmann/mcp-dockhand/issues/214)
* **client:** measure ms/bytes at body completion for streamed responses ([#223](https://github.com/strausmann/mcp-dockhand/issues/223)) ([8ee1d5e](https://github.com/strausmann/mcp-dockhand/commit/8ee1d5e5e085325657295c3322054931eec11dcc)), closes [#215](https://github.com/strausmann/mcp-dockhand/issues/215), references [#215](https://github.com/strausmann/mcp-dockhand/issues/215) [#215](https://github.com/strausmann/mcp-dockhand/issues/215) [pre-#215](https://github.com/pre-/issues/215) [#215](https://github.com/strausmann/mcp-dockhand/issues/215)

### Documentation

* **api:** update API coverage report (automated) ([c103740](https://github.com/strausmann/mcp-dockhand/commit/c10374049afec166e83f240a641f4c72e74e705d))

## [1.15.0](https://github.com/strausmann/mcp-dockhand/compare/v1.14.0...v1.15.0) (2026-08-19)

### Features

* make LOG_LEVEL real, add an access log CrowdSec can parse ([#209](https://github.com/strausmann/mcp-dockhand/issues/209)) ([b88cdaa](https://github.com/strausmann/mcp-dockhand/commit/b88cdaaaa3942933d8104cc7918c9a81bca341fb))

### Bug Fixes

* **client:** unify error logging on flat errType, pin the serializer trap ([#218](https://github.com/strausmann/mcp-dockhand/issues/218)) ([6ed596f](https://github.com/strausmann/mcp-dockhand/commit/6ed596ff2130db301b21ae30a44b29460195d0d9)), closes [#212](https://github.com/strausmann/mcp-dockhand/issues/212)
* **system:** async log destination in production, sync fatal-exit lines ([#216](https://github.com/strausmann/mcp-dockhand/issues/216)) ([e3d785a](https://github.com/strausmann/mcp-dockhand/commit/e3d785a6a49e16af206173c8d21bbd227e861f39)), closes [#210](https://github.com/strausmann/mcp-dockhand/issues/210), references [#210](https://github.com/strausmann/mcp-dockhand/issues/210) [#210](https://github.com/strausmann/mcp-dockhand/issues/210)
* **system:** make log-context isolation a module invariant ([#217](https://github.com/strausmann/mcp-dockhand/issues/217)) ([75c5d0f](https://github.com/strausmann/mcp-dockhand/commit/75c5d0fd43ebd5879c2beb92a839c2747ac35ed4)), closes [#211](https://github.com/strausmann/mcp-dockhand/issues/211), references [#209](https://github.com/strausmann/mcp-dockhand/issues/209)

### Documentation

* **api:** update API coverage report (automated) ([5cdcf31](https://github.com/strausmann/mcp-dockhand/commit/5cdcf3150798bce0946974816cf1ad60e54854b7))

## [1.14.0](https://github.com/strausmann/mcp-dockhand/compare/v1.13.2...v1.14.0) (2026-08-18)

### Features

* **api:** align with Dockhand 1.0.42 ([d170dbf](https://github.com/strausmann/mcp-dockhand/commit/d170dbff4f0889327feeecac23541b8e74f5e946)), references [#1399](https://github.com/strausmann/mcp-dockhand/issues/1399) [#196](https://github.com/strausmann/mcp-dockhand/issues/196)
* **tools:** full secret-provider coverage for Dockhand 1.0.42 ([d9e19c0](https://github.com/strausmann/mcp-dockhand/commit/d9e19c0f38c64478b74ccac2d996e00b68e8bac9)), references [#196](https://github.com/strausmann/mcp-dockhand/issues/196)

### Bug Fixes

* **api:** fail closed when the body-shape collector dies ([c636aeb](https://github.com/strausmann/mcp-dockhand/commit/c636aeb0f986e237661e278396feceb36ec761a6)), closes [#173](https://github.com/strausmann/mcp-dockhand/issues/173), references [#205](https://github.com/strausmann/mcp-dockhand/issues/205) [#205](https://github.com/strausmann/mcp-dockhand/issues/205) [#196](https://github.com/strausmann/mcp-dockhand/issues/196) [#196](https://github.com/strausmann/mcp-dockhand/issues/196)
* **api:** point the coverage generator at the current backup issue ([6496b76](https://github.com/strausmann/mcp-dockhand/commit/6496b761e90487b931bc22d1e1648281aa248690)), references [#164](https://github.com/strausmann/mcp-dockhand/issues/164) [#202](https://github.com/strausmann/mcp-dockhand/issues/202) [#164](https://github.com/strausmann/mcp-dockhand/issues/164) [#202](https://github.com/strausmann/mcp-dockhand/issues/202) [#164](https://github.com/strausmann/mcp-dockhand/issues/164) [#196](https://github.com/strausmann/mcp-dockhand/issues/196) [#202](https://github.com/strausmann/mcp-dockhand/issues/202)
* **stacks:** drop the type argument that hid the endpoint from the extractor ([abced69](https://github.com/strausmann/mcp-dockhand/commit/abced6999c8b4661fc9ad5a11d299b43fb76294b)), references [#198](https://github.com/strausmann/mcp-dockhand/issues/198)
* **stacks:** return the .env content from get_stack_env_raw, not the envelope ([23b2240](https://github.com/strausmann/mcp-dockhand/commit/23b2240f17cdf5fcb6af53636d7de069e0e3c3a2)), closes [#198](https://github.com/strausmann/mcp-dockhand/issues/198), references [#196](https://github.com/strausmann/mcp-dockhand/issues/196)

### Documentation

* **tools:** state outright that exec_container returns no output ([10673d6](https://github.com/strausmann/mcp-dockhand/commit/10673d6e03be114962053cfa1fd80c8118b07697)), references [#195](https://github.com/strausmann/mcp-dockhand/issues/195) [#195](https://github.com/strausmann/mcp-dockhand/issues/195)

### CI/CD

* **api:** gate the body-contract report too, and say why the schema is not gated ([f22cc33](https://github.com/strausmann/mcp-dockhand/commit/f22cc333732275b57e5825bdb03069aea761397e)), references [#201](https://github.com/strausmann/mcp-dockhand/issues/201) [#196](https://github.com/strausmann/mcp-dockhand/issues/196)
* **api:** regenerate coverage doc and gate the derived documents ([e70cd09](https://github.com/strausmann/mcp-dockhand/commit/e70cd09982e8e7408eb2cdf9de09152cb4b32526)), references [#196](https://github.com/strausmann/mcp-dockhand/issues/196)
* **release:** semantic-release-Ausgabe sichtbar machen und Zwangs-Build ermoeglichen ([2dee811](https://github.com/strausmann/mcp-dockhand/commit/2dee811e3de35549cbc4f58158315dd88cf7f175)), references [#196](https://github.com/strausmann/mcp-dockhand/issues/196)

## [1.13.2](https://github.com/strausmann/mcp-dockhand/compare/v1.13.1...v1.13.2) (2026-08-17)

### Bug Fixes

* **stacks:** raw-.env-Antwort als JSON auswerten statt still zu verwerfen ([337b270](https://github.com/strausmann/mcp-dockhand/commit/337b270bfe71867550c113806cff7a5e61fa1d11)), references [#196](https://github.com/strausmann/mcp-dockhand/issues/196)

### Documentation

* **api:** update API coverage report (automated) ([ccc193f](https://github.com/strausmann/mcp-dockhand/commit/ccc193f694a1b00fe54f21824e66a2181b9acdc5))

## [1.13.1](https://github.com/strausmann/mcp-dockhand/compare/v1.13.0...v1.13.1) (2026-08-15)

### Bug Fixes

* **ci:** give api-schema-sync bot commits a valid commitlint scope ([#191](https://github.com/strausmann/mcp-dockhand/issues/191)) ([78d4a98](https://github.com/strausmann/mcp-dockhand/commit/78d4a98fbe272db6ce2f394de8eeeee16cbbae91))

### Documentation

* **api:** update API coverage report (automated) ([36a1f78](https://github.com/strausmann/mcp-dockhand/commit/36a1f78e7f0a14144134f40a4288f561b3f01157))
* **api:** update body-contract findings report (automated) ([5a5bfcf](https://github.com/strausmann/mcp-dockhand/commit/5a5bfcfddb4c17ab97710f862d9dc0146fbeafa7))
* show bearer-token client config when MCP_AUTH_TOKEN is enforced ([#189](https://github.com/strausmann/mcp-dockhand/issues/189)) ([4899d29](https://github.com/strausmann/mcp-dockhand/commit/4899d296847ffd1f6d59bb5996eb632b0b829217)), references [#188](https://github.com/strausmann/mcp-dockhand/issues/188)

## [1.13.0](https://github.com/strausmann/mcp-dockhand/compare/v1.12.0...v1.13.0) (2026-08-12)

### Features

* add self-help / meta tools (server info, update check, tool manifest, diagnostics) ([#186](https://github.com/strausmann/mcp-dockhand/issues/186)) ([b9891bf](https://github.com/strausmann/mcp-dockhand/commit/b9891bf95cd4a75c0460b8a5d5a5a28888f237a8)), references [#116](https://github.com/strausmann/mcp-dockhand/issues/116)
* **security:** opt-in Host/Origin allowlist and bearer auth for /mcp transport ([#188](https://github.com/strausmann/mcp-dockhand/issues/188)) ([25b5e5b](https://github.com/strausmann/mcp-dockhand/commit/25b5e5bfc4e3e7d85bcf09c2e0a7b123bbcaf1de))

## [1.12.0](https://github.com/strausmann/mcp-dockhand/compare/v1.11.0...v1.12.0) (2026-08-11)

### ⚠ BREAKING CHANGES

* **tools:** list_batch_operations renamed to execute_batch; set_user_roles split into add_user_role + remove_user_role; set_git_stack_env_files removed (read-only, redundant). Also: activate_license/create_role/trigger_test_notification/create_container_file body-field fixes; explicit envFilePath on create_git_stack/update_git_stack.

### Features

* **api:** add advisory CROSSREF_UNRESOLVED check to the MCP tool validator ([06fde06](https://github.com/strausmann/mcp-dockhand/commit/06fde0672915e661c51d7cd602f5b5ec045388f6)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)
* **api:** derive slim MCP tool descriptions from OpenAPI operations ([d37b986](https://github.com/strausmann/mcp-dockhand/commit/d37b986189ea1b60605244a30dff8dddb32c3fee)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)
* **api:** promote BODY_PARAM_MISSING_REQUIRED to a hard CI gate ([50609fd](https://github.com/strausmann/mcp-dockhand/commit/50609fd6adce3f40f8ea7518d2a0afc868bf0557)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)
* **ci:** publish committed docs/coverage.md, drop dead coverage-tracker ([#165](https://github.com/strausmann/mcp-dockhand/issues/165)) ([d9aa7c8](https://github.com/strausmann/mcp-dockhand/commit/d9aa7c8f0fee5cc5506f6376ca1c5bfc5df4a423))
* **docs:** add omission registry for deliberately un-mirrored endpoints ([69b06c8](https://github.com/strausmann/mcp-dockhand/commit/69b06c868f24fb54d269dd5d62c43f20ec8fd0da)), references [#164](https://github.com/strausmann/mcp-dockhand/issues/164) [#57](https://github.com/strausmann/mcp-dockhand/issues/57)
* **validate:** body-contract checks (advisory) via OpenApiContractSource ([#166](https://github.com/strausmann/mcp-dockhand/issues/166)) ([2ce6093](https://github.com/strausmann/mcp-dockhand/commit/2ce60939f0f90e7258aefb4861185888803e44e2)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)

### Bug Fixes

* **api:** correct shared-endpoint tool descriptions and lock in cross-ref parity ([cbbc9c9](https://github.com/strausmann/mcp-dockhand/commit/cbbc9c9892eb9e080476c8e79360ebc6fb3fff79)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)
* hard-fail body-contract collector crash, drop unrunnable lint script ([25325aa](https://github.com/strausmann/mcp-dockhand/commit/25325aa75619f06c351bec16e8163d8e9e108676)), closes [#173](https://github.com/strausmann/mcp-dockhand/issues/173) [#176](https://github.com/strausmann/mcp-dockhand/issues/176)
* **tools:** correct 9 real body-contract bugs found by the validator ([#169](https://github.com/strausmann/mcp-dockhand/issues/169)) ([7960ec4](https://github.com/strausmann/mcp-dockhand/commit/7960ec4a492b93d389c3188a0cc09aa3bb8c2af9))
* **tools:** correct body field names for 5 tools (guaranteed 400) ([#168](https://github.com/strausmann/mcp-dockhand/issues/168)) ([1bbbdf9](https://github.com/strausmann/mcp-dockhand/commit/1bbbdf91fa239479f7c8364432c7382e9b238cd0)), closes [#167](https://github.com/strausmann/mcp-dockhand/issues/167)
* **validate:** suppress body-contract false-positives (passthrough + computed-body whitelist) ([#170](https://github.com/strausmann/mcp-dockhand/issues/170)) ([a48a71d](https://github.com/strausmann/mcp-dockhand/commit/a48a71d8729ff52c33485b810e7305f00ffd03ea)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)

### Code Refactoring

* **tools:** derive descriptions from the spec, drop hand-written text ([80a24e9](https://github.com/strausmann/mcp-dockhand/commit/80a24e92c48c93bcdf2e648b47f25d37a9384024)), references [#57](https://github.com/strausmann/mcp-dockhand/issues/57)

### Documentation

* **tools:** name accepted in-place fields for update_container_runtime ([#163](https://github.com/strausmann/mcp-dockhand/issues/163)) ([e335713](https://github.com/strausmann/mcp-dockhand/commit/e335713df582f76a65673ae0c6d028051e1b46bd)), closes [#155](https://github.com/strausmann/mcp-dockhand/issues/155)

## [1.11.0](https://github.com/strausmann/mcp-dockhand/compare/v1.10.0...v1.11.0) (2026-08-10)

### Features

* **tools:** extend validate-mcp-tools.mjs with query-param diff ([59ec907](https://github.com/strausmann/mcp-dockhand/commit/59ec90705d227bd924ea58b31423ceeaa649b696)), references [#81](https://github.com/strausmann/mcp-dockhand/issues/81) [#95](https://github.com/strausmann/mcp-dockhand/issues/95)

### Bug Fixes

* **auth:** normalize base URL for login + surface tool errors ([#159](https://github.com/strausmann/mcp-dockhand/issues/159)) ([600a25d](https://github.com/strausmann/mcp-dockhand/commit/600a25d2a37959c70fe43ad920aa1f7d259601cc)), closes [#116](https://github.com/strausmann/mcp-dockhand/issues/116) [#116](https://github.com/strausmann/mcp-dockhand/issues/116), references [#116](https://github.com/strausmann/mcp-dockhand/issues/116)
* **docker:** healthcheck uses 127.0.0.1 to avoid IPv6 localhost failure on Alpine ([#158](https://github.com/strausmann/mcp-dockhand/issues/158)) ([af6c513](https://github.com/strausmann/mcp-dockhand/commit/af6c513f1dfac248eb4e4b40acea88607d72019d)), closes [#92](https://github.com/strausmann/mcp-dockhand/issues/92) [#84](https://github.com/strausmann/mcp-dockhand/issues/84)
* **registries:** align get_registry_catalog with the real /api/registry/catalog contract ([6511cf2](https://github.com/strausmann/mcp-dockhand/commit/6511cf2350bb5bc37f09f31981cb389188b095fd)), closes [#147](https://github.com/strausmann/mcp-dockhand/issues/147) [#150](https://github.com/strausmann/mcp-dockhand/issues/150)
* **registries:** align search_registry with the real /api/registry/search contract ([62d7799](https://github.com/strausmann/mcp-dockhand/commit/62d7799817006f13ab441f6e4a222a0123d5a633)), closes [#146](https://github.com/strausmann/mcp-dockhand/issues/146)
* **release:** keep package version in sync via @semantic-release/npm (npmPublish:false) ([15c5f3a](https://github.com/strausmann/mcp-dockhand/commit/15c5f3a915a25eb288215eec38dff4353ab24174)), closes [#139](https://github.com/strausmann/mcp-dockhand/issues/139)
* **release:** relax conventional-changelog-writer override to ^9.2.0 ([7c15fd4](https://github.com/strausmann/mcp-dockhand/commit/7c15fd4ab9888fc8d24c1adf58db1aefc3829efa)), closes [#139](https://github.com/strausmann/mcp-dockhand/issues/139), references [semantic-release/release-notes-generator#1021](https://github.com/semantic-release/release-notes-generator/issues/1021)
* **tools:** align exec_container with the real Docker-exec-instance contract ([ec79b47](https://github.com/strausmann/mcp-dockhand/commit/ec79b47207d46e538659f94d692d3af70d72d287)), closes [#81](https://github.com/strausmann/mcp-dockhand/issues/81), references [#81](https://github.com/strausmann/mcp-dockhand/issues/81) [#81](https://github.com/strausmann/mcp-dockhand/issues/81)
* **tools:** correct image-prune settings and trigger HTTP methods ([#141](https://github.com/strausmann/mcp-dockhand/issues/141)) ([6bfce61](https://github.com/strausmann/mcp-dockhand/commit/6bfce61919f1afd47ab3eb44bf86dc6ac1176602)), closes [#138](https://github.com/strausmann/mcp-dockhand/issues/138)
* **tools:** correct required/optional query params for 6 tools ([#153](https://github.com/strausmann/mcp-dockhand/issues/153)) ([bffc498](https://github.com/strausmann/mcp-dockhand/commit/bffc4980c784e34df93ef8c2955c7b17ebb237b7)), closes [#152](https://github.com/strausmann/mcp-dockhand/issues/152)
* **tools:** required/optional-aware query-param check, no manual triage ([7e79e54](https://github.com/strausmann/mcp-dockhand/commit/7e79e544e0138aa23eb8a3169b45aee67152312c)), references [#148](https://github.com/strausmann/mcp-dockhand/issues/148)
* **tools:** update_container — optional settings, explicit fields, reject unknown keys ([#154](https://github.com/strausmann/mcp-dockhand/issues/154)) ([65a71b2](https://github.com/strausmann/mcp-dockhand/commit/65a71b2919691955418f83ce2b0f69480a34b8a1)), closes [#142](https://github.com/strausmann/mcp-dockhand/issues/142)

### Documentation

* **readme:** document mcp-proxy workaround for Claude Desktop (remote) ([#157](https://github.com/strausmann/mcp-dockhand/issues/157)) ([cef7aaf](https://github.com/strausmann/mcp-dockhand/commit/cef7aaf6ef3dd36da1b0b15d7d866aa216aa56a2)), closes [#90](https://github.com/strausmann/mcp-dockhand/issues/90)

## [1.10.0](https://github.com/strausmann/mcp-dockhand/compare/v1.9.1...v1.10.0) (2026-08-09)

### Features

* **server:** bound Streamable HTTP session lifecycle ([4166a6d](https://github.com/strausmann/mcp-dockhand/commit/4166a6d9d7b7508ac989726666ce10d32c501302))

### Bug Fixes

* **release:** migrate presetConfig.types hidden-Feld zu effect (ccc@10) ([40f0719](https://github.com/strausmann/mcp-dockhand/commit/40f071957ae3f9711d881de5d034cd9c0a58c862))
* **release:** render changelog on ccc@10 via conventional-changelog-writer@9 override ([6a49c1b](https://github.com/strausmann/mcp-dockhand/commit/6a49c1b387cc4d974c365e80416d85c9d0d47911)), references [#113](https://github.com/strausmann/mcp-dockhand/issues/113) [semantic-release/release-notes-generator#1021](https://github.com/semantic-release/release-notes-generator/issues/1021)
* **server:** protect founding session from eviction; run DELETE cleanup ([85b3f29](https://github.com/strausmann/mcp-dockhand/commit/85b3f29b134d213767d2a9502ac0eda12b747ef1)), references [#133](https://github.com/strausmann/mcp-dockhand/issues/133)
* **tools:** align stack, system and favorites API contracts ([#131](https://github.com/strausmann/mcp-dockhand/issues/131)) ([1dc0b31](https://github.com/strausmann/mcp-dockhand/commit/1dc0b3183c1ead878f3261698a0de50bf35e0a8c))
* **tools:** send pull/build/forceRecreate body from deploy_stack ([#117](https://github.com/strausmann/mcp-dockhand/issues/117)) ([99e42a9](https://github.com/strausmann/mcp-dockhand/commit/99e42a92dd1fae68a7b461a3a0b636271d70cf23))

## [1.9.1](https://github.com/strausmann/mcp-dockhand/compare/v1.9.0...v1.9.1) (2026-07-19)

### Bug Fixes

* **tools:** route isSecret:false vars to .env in update_stack_env ([#109](https://github.com/strausmann/mcp-dockhand/issues/109)) ([#110](https://github.com/strausmann/mcp-dockhand/issues/110)) ([b637efb](https://github.com/strausmann/mcp-dockhand/commit/b637efb50d4f1042bc73d6b528f1325eab44d80e)), closes [#105](https://github.com/strausmann/mcp-dockhand/issues/105) [#105](https://github.com/strausmann/mcp-dockhand/issues/105) [#105](https://github.com/strausmann/mcp-dockhand/issues/105) [#105](https://github.com/strausmann/mcp-dockhand/issues/105)

### Documentation

* **release:** backfill v1.9.0 changelog entry ([#108](https://github.com/strausmann/mcp-dockhand/issues/108)) ([c4d49af](https://github.com/strausmann/mcp-dockhand/commit/c4d49afa53716ca1b2235e302211d3aef9131057))

### CI/CD

* **release:** restore @semantic-release/git and changelog plugins ([#107](https://github.com/strausmann/mcp-dockhand/issues/107)) ([e02ae91](https://github.com/strausmann/mcp-dockhand/commit/e02ae9171a5359997fd98812afe24e37c2a7836b))

## [1.9.0](https://github.com/strausmann/mcp-dockhand/compare/v1.8.3...v1.9.0) (2026-07-17)

### Features

* **tools:** stack-env ergonomics — summary/hint, remove_stack_env_vars, collision check ([#105](https://github.com/strausmann/mcp-dockhand/issues/105)) ([b18d5ca](https://github.com/strausmann/mcp-dockhand/commit/b18d5cacd66abf10980f01be83702a595995b05e))

### CI/CD

* **deps:** add lockfile-integrity gate (npm ci in node:22-alpine) ([#104](https://github.com/strausmann/mcp-dockhand/issues/104)) ([9f0da7c](https://github.com/strausmann/mcp-dockhand/commit/9f0da7cba2c7675a47f6c26d60e995adc98774a5)), closes [#69](https://github.com/strausmann/mcp-dockhand/issues/69)
* **release:** drop @semantic-release/git and changelog plugins ([#106](https://github.com/strausmann/mcp-dockhand/issues/106)) ([bdecb01](https://github.com/strausmann/mcp-dockhand/commit/bdecb01a2a4a6b5b0247c831135cbc559d8f76ba))

## [1.8.3](https://github.com/strausmann/mcp-dockhand/compare/v1.8.2...v1.8.3) (2026-07-17)

### Bug Fixes

* **deps:** regenerate lockfile so node:22-alpine npm ci is consistent ([#103](https://github.com/strausmann/mcp-dockhand/issues/103)) ([8678b33](https://github.com/strausmann/mcp-dockhand/commit/8678b33ceb258c75bc30817e6dd4849c9307faf5)), closes [#69](https://github.com/strausmann/mcp-dockhand/issues/69)

## [1.8.2](https://github.com/strausmann/mcp-dockhand/compare/v1.8.1...v1.8.2) (2026-07-17)

### Bug Fixes

* **deps:** sync package-lock with semantic-release conventional-commits deps ([#102](https://github.com/strausmann/mcp-dockhand/issues/102)) ([ee930ae](https://github.com/strausmann/mcp-dockhand/commit/ee930ae5f3da0de2fa0ca67287b120496e37309f))

## [1.8.1](https://github.com/strausmann/mcp-dockhand/compare/v1.8.0...v1.8.1) (2026-07-16)

### Bug Fixes

* **ci:** pin artifact actions to v7 (upload-artifact has no v8) ([#101](https://github.com/strausmann/mcp-dockhand/issues/101)) ([9b9ed9f](https://github.com/strausmann/mcp-dockhand/commit/9b9ed9f636445be6ddaacece01048d02d4f5a857)), closes [#100](https://github.com/strausmann/mcp-dockhand/issues/100)

## [1.8.0](https://github.com/strausmann/mcp-dockhand/compare/v1.7.0...v1.8.0) (2026-07-16)

### Features

* **tools:** close MCP API coverage gap — 19 new tools (MISSING_TOOL: 20 → 0) ([#94](https://github.com/strausmann/mcp-dockhand/issues/94)) ([a31c4e0](https://github.com/strausmann/mcp-dockhand/commit/a31c4e06ed89462918c2b7c4269469bc8c4f7490)), closes [#82](https://github.com/strausmann/mcp-dockhand/issues/82)

### Bug Fixes

* **ci:** align upload-artifact to v8 to match download-artifact ([#100](https://github.com/strausmann/mcp-dockhand/issues/100)) ([d499a5f](https://github.com/strausmann/mcp-dockhand/commit/d499a5fae867364b5ac26f2db8e581352449d389)), closes [#68](https://github.com/strausmann/mcp-dockhand/issues/68)
* **ci:** event-agnostic timestamp for OCI image.created label ([#98](https://github.com/strausmann/mcp-dockhand/issues/98)) ([048a650](https://github.com/strausmann/mcp-dockhand/commit/048a6505c1b3f86a1b65f80087ed26aaa57dabcb)), closes [#97](https://github.com/strausmann/mcp-dockhand/issues/97)
* **ci:** run releases nightly + on demand, not on every push to main ([#97](https://github.com/strausmann/mcp-dockhand/issues/97)) ([d896927](https://github.com/strausmann/mcp-dockhand/commit/d89692789d9dbbe1ae72826ee6f0be4636c61993))

## [1.7.0](https://github.com/strausmann/mcp-dockhand/compare/v1.6.2...v1.7.0) (2026-07-16)

### Features

* **ci:** auto-update sticky coverage tracker on every schema sync ([#61](https://github.com/strausmann/mcp-dockhand/issues/61)) ([2ca6254](https://github.com/strausmann/mcp-dockhand/commit/2ca62548625d9c26abb8364fb03e277fa5a19862)), closes [#60](https://github.com/strausmann/mcp-dockhand/issues/60)

## [1.6.2](https://github.com/strausmann/mcp-dockhand/compare/v1.6.1...v1.6.2) (2026-07-16)

### Bug Fixes

* **stacks:** update_stack_env defaults to merge-semantic to prevent variable data loss ([#82](https://github.com/strausmann/mcp-dockhand/issues/82)) ([1544621](https://github.com/strausmann/mcp-dockhand/commit/15446219c568c6cc691ed5a15fb6de124fd03fd8))

## [1.6.1](https://github.com/strausmann/mcp-dockhand/compare/v1.6.0...v1.6.1) (2026-07-16)

### Bug Fixes

* **ci:** amd64-only docker smoke build to stop 6h QEMU hangs ([#93](https://github.com/strausmann/mcp-dockhand/issues/93)) ([737e367](https://github.com/strausmann/mcp-dockhand/commit/737e367b0e4700404a3e366fdd27ebde81b7e52e)), closes [#82](https://github.com/strausmann/mcp-dockhand/issues/82) [#61](https://github.com/strausmann/mcp-dockhand/issues/61) [#76](https://github.com/strausmann/mcp-dockhand/issues/76) [#77](https://github.com/strausmann/mcp-dockhand/issues/77) [#66](https://github.com/strausmann/mcp-dockhand/issues/66)

## [1.6.0](https://github.com/strausmann/mcp-dockhand/compare/v1.5.0...v1.6.0) (2026-05-16)

### Features

* **tools:** close MCP API coverage gap — 44 new tools ([#64](https://github.com/strausmann/mcp-dockhand/issues/64)) ([e0e7057](https://github.com/strausmann/mcp-dockhand/commit/e0e70572d079bb3fd1bf73803f2bd203e36b430c)), closes [#58](https://github.com/strausmann/mcp-dockhand/issues/58) [#62](https://github.com/strausmann/mcp-dockhand/issues/62)

## [1.5.0](https://github.com/strausmann/mcp-dockhand/compare/v1.4.0...v1.5.0) (2026-05-16)

### Features

* **tools:** audit and expand all 222 MCP tool descriptions for AI disambiguation ([#63](https://github.com/strausmann/mcp-dockhand/issues/63)) ([b337e4c](https://github.com/strausmann/mcp-dockhand/commit/b337e4c05adb4087d4683d610832ad6504b7d59e)), closes [#60](https://github.com/strausmann/mcp-dockhand/issues/60) [#58](https://github.com/strausmann/mcp-dockhand/issues/58)

## [1.4.0](https://github.com/strausmann/mcp-dockhand/compare/v1.3.0...v1.4.0) (2026-05-16)

### Features

* **ci:** publish multi-arch (amd64 + arm64) Docker images on release ([#59](https://github.com/strausmann/mcp-dockhand/issues/59)) ([7390d6a](https://github.com/strausmann/mcp-dockhand/commit/7390d6af9b74cb32e545ec5d42ac58376b21b081)), closes [#54](https://github.com/strausmann/mcp-dockhand/issues/54) [#54](https://github.com/strausmann/mcp-dockhand/issues/54)

## [1.3.0](https://github.com/strausmann/mcp-dockhand/compare/v1.2.0...v1.3.0) (2026-05-16)

### Features

* **stacks:** add update_stack_env_raw + remove non-functional rawContent param ([#58](https://github.com/strausmann/mcp-dockhand/issues/58)) ([9166310](https://github.com/strausmann/mcp-dockhand/commit/9166310690dc30fdc42a9919d1dc0a11642b2986)), closes [#57](https://github.com/strausmann/mcp-dockhand/issues/57) [#56](https://github.com/strausmann/mcp-dockhand/issues/56) [#25](https://github.com/strausmann/mcp-dockhand/issues/25)

## [1.2.0](https://github.com/strausmann/mcp-dockhand/compare/v1.1.1...v1.2.0) (2026-03-29)

### Features

* migrate to Zod v4 and TypeScript 6 ([#34](https://github.com/strausmann/mcp-dockhand/issues/34)) ([9efda1b](https://github.com/strausmann/mcp-dockhand/commit/9efda1b8d676cb9e7e58044fad36c9c5aa0f029d)), closes [#13](https://github.com/strausmann/mcp-dockhand/issues/13)

## [1.1.1](https://github.com/strausmann/mcp-dockhand/compare/v1.1.0...v1.1.1) (2026-03-29)

### Bug Fixes

* **ci:** add Husky + commitlint for commit message validation ([ed6ef6f](https://github.com/strausmann/mcp-dockhand/commit/ed6ef6f79e61831ce7efd8457cf3b22f04730d6d))

## [1.1.0](https://github.com/strausmann/mcp-dockhand/compare/v1.0.0...v1.1.0) (2026-03-29)

### Features

* **containers:** add download_container_file and upload_container_file tools ([#23](https://github.com/strausmann/mcp-dockhand/issues/23)), closes [#18](https://github.com/strausmann/mcp-dockhand/issues/18)
* **tests:** add Vitest test suite with path encoding and tool registration tests ([#24](https://github.com/strausmann/mcp-dockhand/issues/24)), closes [#19](https://github.com/strausmann/mcp-dockhand/issues/19)
* **ci:** automated Dockhand API schema sync and MCP tool validation ([#25](https://github.com/strausmann/mcp-dockhand/issues/25))
* **ci:** add semantic-release with auto CHANGELOG, GitHub Release, and GHCR Docker build

### Bug Fixes

* **environments:** add host/port parameters for hawser-standard mode ([#15](https://github.com/strausmann/mcp-dockhand/issues/15)), closes [#4](https://github.com/strausmann/mcp-dockhand/issues/4)
* **environments:** extract resolveHostPort helper, add connectionType gate, fix port defaults ([#21](https://github.com/strausmann/mcp-dockhand/issues/21)), closes [#20](https://github.com/strausmann/mcp-dockhand/issues/20)
* **security:** apply encodePath consistently on all 128 path parameters ([#22](https://github.com/strausmann/mcp-dockhand/issues/22)), closes [#16](https://github.com/strausmann/mcp-dockhand/issues/16)
* **api:** correct HTTP methods for 21 MCP tools to match Dockhand API ([#31](https://github.com/strausmann/mcp-dockhand/issues/31)), closes [#27](https://github.com/strausmann/mcp-dockhand/issues/27)
* **tools:** replace generic config/settings with typed parameters ([#29](https://github.com/strausmann/mcp-dockhand/issues/29)), closes [#17](https://github.com/strausmann/mcp-dockhand/issues/17)
* **tests:** improve test precision for tool registration and environment scope ([#28](https://github.com/strausmann/mcp-dockhand/issues/28)), closes [#26](https://github.com/strausmann/mcp-dockhand/issues/26)
* **review:** address consolidated review findings from PRs #21-#29 ([#32](https://github.com/strausmann/mcp-dockhand/issues/32)), closes [#30](https://github.com/strausmann/mcp-dockhand/issues/30)

### Documentation

* add CLAUDE.md, Copilot and Gemini review instructions
* update review instructions — verify against upstream Dockhand/Hawser source

## [1.0.0](https://github.com/strausmann/mcp-dockhand/releases/tag/v1.0.0) (2026-03-29)

### Features

* Initial release with 130+ MCP tools for Dockhand Docker Management
* **Container Management** (27 tools): list, inspect, logs, stats, files, updates, pause, rename
* **Stack Management** (21 tools): compose, env, scanning, deploy, relocate, adopt
* **Image Management** (9 tools): pull, push, tag, scan, export, history
* **Network Management** (7 tools): create, inspect, connect/disconnect, prune
* **Volume Management** (9 tools): browse, clone, export, file content
* **Git Stack Management** (15 tools): deploy, sync, webhooks, credentials, repositories
* **Environment Management** (18 tools): connection test, timezone, notifications, pruning
* **Auth & Hawser** (12 tools): OIDC, LDAP, session, tokens
* **Audit** (4 tools): logging, events, export
* **Notifications** (8 tools): create, test, trigger
* **Registry** (10 tools): catalog, search, tags
* **System** (19 tools): health, disk, license, Prometheus metrics
* **Users & Roles** (20 tools): MFA, profiles, favorites, roles, RBAC
* **Schedules** (9 tools): execution, automation
* **Auto-Update** (3 tools): container update policies
* Streamable HTTP transport (MCP Spec 2025-03-26)
* Multi-session support with Factory Pattern and automatic cleanup
* Session-based authentication with auto-relogin on 401
* Environment filter on all endpoints for security
* Docker image with multi-stage build, non-root user, healthcheck

### Bug Fixes

* Multi-session bug "Already connected to a transport" ([#1](https://github.com/strausmann/mcp-dockhand/issues/1))
