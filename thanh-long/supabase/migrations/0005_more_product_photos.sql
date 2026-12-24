-- Thêm ảnh chụp cho sản phẩm mẫu TL-. Chỉ đổi chỗ còn dùng đúng ảnh mặc định, không đụng ảnh cửa hàng tự chọn.
update products set images='["/img/sp/anh-co-nhua"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/co';
update products set images='["/img/sp/anh-te-nhua"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/te';
update products set images='["/img/sp/anh-den-pha"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/den-pha';
update products set images='["/img/sp/anh-bong-tru"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/bong-tru';
update products set images='["/img/sp/anh-voi-xit"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/voi-xit';
update products set images='["/img/sp/anh-thoat-san"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/pheu-thoat-san';
update products set images='["/img/sp/anh-xi-phong"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/xi-phong';
update products set images='["/img/sp/anh-may-bom"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/may-bom';
update products set images='["/img/sp/anh-may-khoan"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/may-khoan';
update products set images='["/img/sp/anh-khoa-dong"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/o-khoa';
update products set images='["/img/sp/anh-but-thu"]'::jsonb, updated_at=now() where sku like 'TL-%' and images->>0='/img/sp/but-thu-dien';
