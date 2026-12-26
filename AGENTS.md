# CoEvoLab website rules

- All public pages, navigation, text, visual labels, roadmap stages and research updates must be published in both Korean and English together. No single-language page or unfinished translation may be released.
- Maintain the user's selected language across page navigation and document links.
- Make and verify changes on `dev` before publishing to `main`. Keep existing approved content, design and features unless a change is explicitly requested.
- Do not present planned research as completed; publish only material approved for public release.

## Git development and release workflow

- Develop and commit changes on `dev`; never develop directly on `main`.
- Verify the actual `dev` revision with appropriate syntax, functional and regression checks, and review the diff against `main`. If verification fails or required checks are incomplete, keep `main` unchanged.
- After successful verification, merge only the approved, verified changes from `dev` into `main` through a pull request. Recheck the remote merge and, for the website, the Pages deployment and live result.
- Do not automatically merge or synchronize `main` back into `dev` after release. Sync only when needed to integrate legitimate upstream changes or safely resolve divergence; do not force-push or rewrite history for routine synchronization.
- Keep private research and unreleased materials in the private repository; public repository branches are public regardless of their names.

## Git 개발·배포 원칙

- 개발·수정 및 커밋은 `dev`에서 진행하고 `main`에서 직접 개발하지 않는다.
- 실제 원격 `dev`의 변경 범위를 `main`과 비교하고 가능한 문법·기능·회귀 검사를 수행한다. 필수 검증이 미완료되거나 실패하면 `main`을 변경하지 않는다.
- 검증이 완료된 승인 범위의 변경만 PR을 통해 `dev` → `main`으로 병합한다. 원격 병합 결과와 홈페이지의 경우 Pages 배포 및 공개 결과를 재확인한다.
- 배포 후 `main` → `dev` 역병합·동기화를 자동으로 반복하지 않는다. 상류 변경 반영 또는 안전한 분기 해소 등 필요할 때만 수행하며, 일상적인 동기화 목적으로 강제 푸시와 이력 재작성을 하지 않는다.
- 미공개 연구는 비공개 저장소에 보관한다. 공개 저장소의 `dev` 역시 공개 브랜치다.
