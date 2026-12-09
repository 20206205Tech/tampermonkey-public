# tampermonkey-public

Nhiều chương trình Tampermonkey trong một repo. Mỗi chương trình là một thư mục, build ra một file `.user.js`.

```
src/scripts/<tên>/main.js   # code chương trình (import được code dùng chung)
src/scripts/<tên>/meta.js   # header Tampermonkey: name, description, version, match, grant, icon…
src/shared/                 # code dùng chung (rollup chỉ gộp phần được import)
dist/<tên>.user.js          # kết quả build (không commit; GitHub Actions đẩy sang nhánh `build`)
```

## Thêm chương trình
1. Tạo `src/scripts/<tên>/main.js` và `meta.js` (chép từ `src/scripts/jira-copy-issue-urls/`).
2. `npm run build` → `dist/<tên>.user.js`. Không cần sửa `rollup.config.mjs`.
3. Tăng `version` trong `meta.js` mỗi lần đổi code để Tampermonkey tự cập nhật.

`updateURL` / `downloadURL` / `homepageURL` / `namespace` / `author` tự điền nếu `meta.js` không ghi.

## Lệnh
```sh
npm i
npm run build              # build tất cả
SCRIPTS=1,3 npm run build  # chỉ build vài chương trình
```

## Cài vào Tampermonkey
Push lên `main` → GitHub Actions (`.github/workflows/build.yml`) build và đẩy `dist/` sang nhánh `build`. Mở link:
`https://github.com/20206205Tech/tampermonkey-public/raw/build/dist/<tên>.user.js`

## Trên VPS
Commit trên `main` thì hook post-commit chung (`.share/configs/git-hooks/_dispatch`) tự `git push origin main`
(log: `.git/auto-push.log`).
