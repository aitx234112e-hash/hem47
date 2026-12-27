# Bạn (nhân vật chính, nữ) bản chibi (07/12)

Cùng kiểu với bộ chibi Chị Mai. Khung cao 29, PNG RGBA nền trong suốt, alpha chỉ 0 hoặc 255. `1x/` cỡ thật, `4x/` phóng 4 lần, `xem-truoc/` chỉ để xem.
Dáng nghiêng phải dựng theo hình mẫu Sam gửi 07/12: đầu tròn, mái chéo xuống tai, kẹp hoa phía sau đỉnh đầu; khung nghiêng rộng 21. Chính diện: tóc ngang vai uốn cụp. Bạn không có lông mày ở mọi khung, chỉ có má hồng khi cười; miệng cùng một màu. Khung rộng hơn 19 canh trái: góc trên trái trùng khung đứng.

| Tracker | File | Ghi chú |
|---|---|---|
| #1 idle | `char_player_f_idle_01..04` | Nghiêng phải, kéo vali: gốc, nhún, gốc, chớp mắt. |
| #2 walk | `char_player_f_walk_01..08` | Nghiêng phải, kéo vali. Chân trước nhấc 1-2-1 px, rồi chân sau; thân không nhún. |
| #1–2 prop | `prop_vali_hong.png` (7×8, vẽ lại cỡ chibi) | Vẽ vali TRƯỚC (nằm sau người) tại (-1, +21). Tay xa nắm cán ló sau balo. |
| #3 interact | `char_player_f_interact_01..03` | Tay buông, gập khuỷu tầm eo, chìa thẳng ra trước. |
| #4 sit | `char_player_f_sit_01..02` | Ngồi ghế, khung 2 gật đầu nhắm mắt. |
| #4 prop | `prop_ghe_nhua.png` (10×4, vẽ lại cỡ chibi) | Vẽ ghế TRƯỚC (nằm sau người) tại (+3, +25). |
| #8 give | `char_player_f_give_01..05` | 01 cầm phong bì tầm eo, 02 chìa phong bì, 03 chìa chìa khóa, 04 tay không, 05 rút tay. |
| #5 carry | `char_player_f_carry_01..04` | Chính diện, khiêng tủ cùng Tuấn, cùng nhịp bộ chibi Tuấn: gồng sức (mắt > <, miệng ^), bước + mồ hôi, thở mệt, bước + mồ hôi. Khung Bạn đặt (+37, 0) so với khung Tuấn; tủ `tuan/prop_tu_go.png` vẽ sau cùng, tại (-23, +3) so với khung Bạn (che tay trái của Bạn). |
| #6 photo_wave | `char_player_f_photo_wave_01..04` | Chính diện, cười, giơ tay vẫy ra/vào, nháy mắt khung 2–3. |
| #7 photo_stand | `char_player_f_photo_stand_01..02` | Chính diện, cười mỉm, khung 2 chớp mắt. |
| biểu cảm | `char_player_f_face_vui_01..02`, `buon_01..02`, `char_player_f_face_sheet` | Vui: mắt cười ^ ^; buồn: miệng nhỏ hình ^, khung 2 mắt cụp và rơi nước mắt. Cùng cỡ khung đứng. |
| #9 | `port_player_f_binh-thuong.png`, `port_player_f_vui.png`, `port_player_f_buon.png` | Tạm dùng lại chân dung cũ. |
