-- Thay ảnh dựng 3D bằng ảnh chụp ở banner, bài viết. Chỉ đổi chỗ còn dùng ảnh mặc định, không đụng ảnh cửa hàng tự chọn.
update banners set image='/img/canh/anh-dung-cu', image_mobile='/img/canh/anh-dung-cu-m' where image='/img/canh/hero-chinh';
update banners set image='/img/canh/anh-tuoi', image_mobile='/img/canh/anh-tuoi-m' where image='/img/canh/bn-mua-kho';
update banners set image='/img/canh/anh-son', image_mobile='/img/canh/anh-son-m' where image='/img/canh/bn-son';
update banners set image='/img/canh/anh-den' where image='/img/canh/hero-den';
update banners set image='/img/canh/anh-vit' where image='/img/canh/hero-tho';
update campaigns set banner='/img/canh/anh-voi', banner_mobile='/img/canh/anh-voi-m' where banner='/img/canh/bn-phong-tam';
update articles set cover='/img/canh/anh-tuoi' where cover='/img/canh/bn-mua-kho';
update articles set cover='/img/canh/anh-voi' where cover='/img/canh/phong-tam';
update articles set cover='/img/canh/anh-den' where cover='/img/canh/phong-khach-toi';
