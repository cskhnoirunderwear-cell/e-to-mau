# Be To Mau

App ve tranh to mau cho iPad, lam bang HTML/CSS/JavaScript thuan. App co 16 tranh mau, bang mau lon, but ve, tay, hoan tac, xoa mau va luu anh PNG. Sau khi dua len web, be co the mo bang Safari va them vao man hinh chinh nhu mot app.

## Mo thu tren may Mac

1. Mo Terminal.
2. Di vao thu muc nay:

```sh
cd /Users/mr.tuu/Documents/Codex/2026-05-31/t-o-app-v-tranh-t
```

3. Chay may chu cuc bo:

```sh
python3 -m http.server 8080
```

4. Mo trinh duyet va vao:

```text
http://localhost:8080
```

## Cai len iPad cach de nhat

Can dua app len mot dia chi HTTPS. Cach mien phi, de lam nhat la GitHub Pages.

### Buoc 1: Tao tai khoan GitHub

1. Vao https://github.com.
2. Bam Sign up.
3. Tao tai khoan va xac minh email.

### Buoc 2: Tao kho chua app

1. Trong GitHub, bam dau `+` o goc tren.
2. Chon `New repository`.
3. Dat ten, vi du `be-to-mau`.
4. Chon `Public`.
5. Bam `Create repository`.

### Buoc 3: Tai file app len GitHub

1. Trong repository vua tao, bam `uploading an existing file`.
2. Keo tat ca file trong thu muc app nay len: `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `icon-512.png`, `README.md`.
3. Bam `Commit changes`.

### Buoc 4: Bat GitHub Pages

1. Vao tab `Settings` cua repository.
2. Ben trai chon `Pages`.
3. O `Build and deployment`, muc `Source`, chon `Deploy from a branch`.
4. O `Branch`, chon `main` va thu muc `/root`.
5. Bam `Save`.
6. Cho khoang 1-3 phut. GitHub se hien link dang:

```text
https://ten-tai-khoan.github.io/be-to-mau/
```

### Buoc 5: Them app vao man hinh chinh iPad

1. Tren iPad, mo Safari.
2. Vao link GitHub Pages o buoc tren.
3. Bam nut chia se cua Safari.
4. Chon `Add to Home Screen` / `Them vao Man hinh chinh`.
5. Dat ten `Be To Mau`.
6. Bam `Add` / `Them`.

Tu lan sau, bam icon `Be To Mau` tren man hinh chinh de dung. Sau lan mo dau, app co the chay offline voi cac file da cache.

## Cach sua app sau nay

- Them mau: sua mang `paletteColors` trong `app.js`.
- Them tranh: them ham ve moi trong `app.js`, roi them vao mang `templates`.
- Doi giao dien: sua `styles.css`.
- Sau khi sua tren GitHub, cho GitHub Pages cap nhat vai phut, roi mo lai app tren iPad.

## Luu y cho be 3 tuoi

- Nen bat Guided Access tren iPad de be khong thoat app lung tung: Settings > Accessibility > Guided Access.
- Nen dung Apple Pencil hoac but cam ung dau mem neu co.
- Nut `Luu anh` se tao file PNG; tren iPad, Safari se hoi cach tai/luu tuy cau hinh may.
