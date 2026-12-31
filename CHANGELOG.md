# Changelog

## [0.4.0](https://github.com/justb81/Madfluencer/compare/v0.3.0...v0.4.0) (2026-12-30)


### Features

* add engagement mechanic for follower growth in Phase 0 ([ff210d2](https://github.com/justb81/Madfluencer/commit/ff210d2d9b1edbaa0d0fb1f4f9c4dabc9b320826))
* add engagement mechanic for follower growth in Phase 0 ([860e3ca](https://github.com/justb81/Madfluencer/commit/860e3ca382bb04c6402f2d3cfb4f19a356e521db))
* add persistence module for game state save/load (localStorage) ([fef68da](https://github.com/justb81/Madfluencer/commit/fef68da353f1829633221eaa50dad89b24d5a254))
* add save/load UI controls to DashboardView ([1ad61b5](https://github.com/justb81/Madfluencer/commit/1ad61b517dd1bea9b676a6a50cc6c04836368908))
* implement issue [#13](https://github.com/justb81/Madfluencer/issues/13) - local game state persistence ([928ac7c](https://github.com/justb81/Madfluencer/commit/928ac7c9903a323824e4f755d0bcb9b71af56c10))
* integrate persistence with GameStore (load/save methods) ([163a906](https://github.com/justb81/Madfluencer/commit/163a906d2e431ddd14a2fbe452ae588aed7a6bca))
* update persistence module (localStorage, reliable, no IndexedDB type issues) ([27e801c](https://github.com/justb81/Madfluencer/commit/27e801cac16cc4f9075b780bc66e24382d8c8984))


### Bug Fixes

* add comprehensive tests for simulation core module ([7229c1f](https://github.com/justb81/Madfluencer/commit/7229c1f30c345b25443776ff64d3192bf43d79ab))
* add coverage tests for simulation core module ([af4f6ca](https://github.com/justb81/Madfluencer/commit/af4f6cac4db7fcbbabbae334c32a36aaefc2b4d3))
* add format selection tests to simulation.spec.ts ([18d7d25](https://github.com/justb81/Madfluencer/commit/18d7d25b2821927c1ce37eabcc0a892f99cdc80d))
* add spdx headers to threshold_readme.md ([530c2a7](https://github.com/justb81/Madfluencer/commit/530c2a76263a8af0a3435d60e70b0265b661b261))
* finalize lint errors, tests, and coverage threshold adjustment ([a6a84a0](https://github.com/justb81/Madfluencer/commit/a6a84a09484b55b0f35ca04948a0b128807ed705))
* remove lint errors from simulation.ts and spec ([7f40c53](https://github.com/justb81/Madfluencer/commit/7f40c53fd3e4a16ddc557b2b4c0c509ede3c4d42))
* remove lint errors from simulation.ts and spec ([5bbad07](https://github.com/justb81/Madfluencer/commit/5bbad07b5782805ad298db29a230357f3a58dab2))

## [0.3.0](https://github.com/justb81/Madfluencer/compare/v0.2.0...v0.3.0) (2026-12-29)


### Features

* implement headless simulation harness and anti-dominanz balancing tests (Issue [#11](https://github.com/justb81/Madfluencer/issues/11)) ([ee288b5](https://github.com/justb81/Madfluencer/commit/ee288b5ab407ec4aaa0d7771362e8f46e9f68afa))
* implement headless simulation harness and anti-dominanz balancing tests (Issue [#11](https://github.com/justb81/Madfluencer/issues/11)) ([75db11c](https://github.com/justb81/Madfluencer/commit/75db11c6b9b690c500913f4ad09ebb8491145d4b))


### Bug Fixes

* **pwa:** check message origin and scope manifest id ([8c50e53](https://github.com/justb81/Madfluencer/commit/8c50e5321ecdad5371176efc260cf3b4c99ee209))
* **pwa:** check message origin and scope manifest id ([d012667](https://github.com/justb81/Madfluencer/commit/d012667802983ee0ff0d468eb32a32b69564be64))

## [0.2.0](https://github.com/justb81/Madfluencer/compare/v0.1.0...v0.2.0) (2026-12-29)


### Features

* **config:** add multi-format platform feature matrix ([11ffb92](https://github.com/justb81/Madfluencer/commit/11ffb922588859fcbab79d8564cb20c94cf3ab27))
* **config:** add multi-format platform feature matrix ([f436466](https://github.com/justb81/Madfluencer/commit/f436466c27a87da77f509f7dd33c18f1057d757f))
* **config:** add schema validation and phase 0 balancing ([cf754cd](https://github.com/justb81/Madfluencer/commit/cf754cd1cd29ebc611072106c6e91a7e3cd3dbcf))
* **config:** add schema validation and phase 0 balancing ([5b7af11](https://github.com/justb81/Madfluencer/commit/5b7af11c861761b1431edaddc6ba50edefbf55a2))
* **content:** add declarative JSON content packs with schema validation ([c5c5a66](https://github.com/justb81/Madfluencer/commit/c5c5a660b59611b9d8e054a162f40d88c0e70ec0))
* **content:** add declarative JSON content packs with schema validation ([5becec1](https://github.com/justb81/Madfluencer/commit/5becec1ded60a383dbbae06613e98877ad657234))
* **core:** add comprehensive test suite with 47 tests and 99.55% branch coverage ([bd4456c](https://github.com/justb81/Madfluencer/commit/bd4456c9d701b169200271467e7c60c096c98e34))
* **core:** add comprehensive test suite with 47 tests and fix branch coverage ([4d7216d](https://github.com/justb81/Madfluencer/commit/4d7216dda988a931775c3abbaa43f11f775da505))
* **core:** add seeded PRNG, time model and resource mechanics ([49bf0b2](https://github.com/justb81/Madfluencer/commit/49bf0b2324752518c413fd8aa00a78b57ad7b633))
* **core:** add seeded PRNG, time model and resource mechanics ([4b8ef2d](https://github.com/justb81/Madfluencer/commit/4b8ef2d189c32dcdc24e71231bd10b49002f3c67))
* **core:** establish module structure and clean up template leftovers ([54c38fe](https://github.com/justb81/Madfluencer/commit/54c38fe385457d795dbd1189b3f2dee787c0aa1f))
* **core:** establish module structure and clean up template leftovers ([0c74710](https://github.com/justb81/Madfluencer/commit/0c747103fd99a4fbb1eab40516fe3021fa2ea041))
* implement remaining tasks from issue [#10](https://github.com/justb81/Madfluencer/issues/10) ([d72e053](https://github.com/justb81/Madfluencer/commit/d72e0539f3258c31e78c8c557bc5d109044ef814))
* implement remaining tasks from issue [#10](https://github.com/justb81/Madfluencer/issues/10) - theme-tag-und-zielgruppen-cluster-system ([c426178](https://github.com/justb81/Madfluencer/commit/c42617851066d9c24ccc2276a8c06c958c0725f6))
* **phase0:** add playable garage prototype ui ([b8f4b7c](https://github.com/justb81/Madfluencer/commit/b8f4b7cdb6387a33b25fb76dd0bbb95e7b28321c))
* **phase0:** add playable garage prototype ui ([3f7d012](https://github.com/justb81/Madfluencer/commit/3f7d012810252814773deae6c2389940fffe93e2))


### Bug Fixes

* add PR creation rule and fix content coverage gate ([6c5eb6d](https://github.com/justb81/Madfluencer/commit/6c5eb6dd2af9f4a80fb80817feba5655b2288925))
* address code-review findings from main ([04facbd](https://github.com/justb81/Madfluencer/commit/04facbdfcce03b9b404b7d67f7821aa334cf7825))
* **content:** require meta, validate resident.name and non-negative energy conditions ([4e60740](https://github.com/justb81/Madfluencer/commit/4e607409a00aa4080ab7c3cf9de98749b8c1ccb9))
* **core:** advanceDay advances a full day; calculateReach is platform-aware ([4611174](https://github.com/justb81/Madfluencer/commit/46111743e01359b39e242819965e7bbaf0dc74dc))
* **core:** fix ESLint prefer-const error in advanceTime ([fc981c1](https://github.com/justb81/Madfluencer/commit/fc981c13e1623a7131c80dfb36c4f1792594eaf3))
* **core:** remove unused rng parameters and fix advanceDay type errors ([c85ef9b](https://github.com/justb81/Madfluencer/commit/c85ef9b0af5cfcb0c1a0d3911e33932933ba831b))
* type safety and schema validation improvements ([66ed201](https://github.com/justb81/Madfluencer/commit/66ed201a597d6ee997664eba782ef7ba4d820273))
* type safety and schema validation improvements ([b0d0189](https://github.com/justb81/Madfluencer/commit/b0d0189f53be966443416ccf09233f14baa8a5ee))
* update architecture.md references in schema.md to use GDD instead of non-existent sections ([0bb8f34](https://github.com/justb81/Madfluencer/commit/0bb8f3471024e343b3cca96c8e44f23bce40ec68))
