# Chị Mai bản chibi (07/12)

Bộ sprite chibi đầy đủ của Chị Mai, cùng kiểu với `../ca-nhom-chibi.png`. PNG RGBA nền trong suốt, alpha chỉ 0 hoặc 255. `1x/` là cỡ thật, `4x/` phóng 4 lần nearest-neighbor để xem, `xem-truoc/` chỉ để xem.

Khung 19×29, riêng vẫy tay 22×29 và chìa khóa 28×29 (rộng thêm bên phải để chứa tay; góc trên trái trùng các khung khác nên Chị Mai đứng y chỗ cũ). Mặt (07/12 bản 2): lông mày 3px luôn có, mắt nhỏ 1×2 nhích lên, miệng 3px chừa hàng dưới cho miệng cười. Tay 1px có viền hai bên, chân liền chỉ cách 1 nét giữa, máy ảnh đeo trước ngực, áo bà ba tím tay dài, quần đen, giày đỏ.

| Tracker | File | Ghi chú |
|---|---|---|
| #23 | `char_mai_idle_01..04`, `char_mai_walk_01..06`, `char_mai_idle_walk_sheet` | Đứng thở: gốc, nhún, gốc, chớp mắt. Đi bộ: hai chân thay phiên nhấc, nhún 1px. |
| #24 | `char_mai_camera_01..04`, `char_mai_camera_sheet` | Cầm trước ngực, nâng ngang cằm, ngắm che mắt, chớp flash (vẽ sẵn trong khung 4). |
| #25 | `char_mai_actions_wave_01..04` (22×29) | Tay phải giơ lên cạnh đầu, phẩy ra vào. |
| #25 | `char_mai_actions_key_01..03` (28×29), `char_mai_actions_key_sheet` | Chìa tay, cầm chìa khóa vàng chìa ra, rút về vẫn cầm chìa. |
| #25 | `char_mai_actions_photo_01..03` + `prop_hop_anh.png` (11×6) | Cất ảnh vào hộp. Vẽ hộp đè lên sprite tại (+4, +23). |
| biểu cảm | `char_mai_face_vui_01..02`, `char_mai_face_buon_01..02`, `char_mai_face_sheet` | Vui: mắt cười ^ ^, má hồng, không lông mày; 01 miệng cười khép, 02 há miệng cười. Buồn: mày chau, miệng nhỏ hình ^; 02 mắt cụp và rơi nước mắt, cùng cỡ khung đứng. |
| #25 | `char_mai_actions_cry_01..06`, `char_mai_actions_sheet` (vẫy tay, cất ảnh, khóc) | Rơm rớm, giọt lệ rơi, dòng lệ dài, nhắm mắt mếu, nấc (cúi xuống), lệ tách giọt. Lặp 4–6 khi khóc kéo dài. |

Chân dung #26: tạm dùng lại 3 chân dung 48×48 hiện có của `mai/`.
Xem trước: `xem-truoc/tong-hop-mai-chibi.png`, `xem-truoc/mai-chibi-4x.gif`. Mã nguồn: `mai_chibi.py` (cần `../chibi.py`).
