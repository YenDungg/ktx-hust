Trong ký túc xá. Thông qua kênh chat này, sinh viên có thể trao đổi thông tin, phản ánh
các vấn đề phát sinh trong sinh hoạt hoặc nhận thông báo từ ban quản lý. Nội dung trao
đổi được hệ thống lưu trữ nhằm phục vụ công tác theo dõi, hỗ trợ xử lý sự cố và nâng
cao hiệu quả quản lý.

```
Hình 2.5: Quy trình nghiệp vụ chuyển/ trả phòng
```
Trong quá trình ở nội trú có thể phát sinh các nhu cầu hoặc tình huống đặc biệt liên
quan đến chỗ ở của sinh viên. Hệ thống cho phép sinh viên gửi yêu cầu thay đổi chỗ ở
trong kỳ, bao gồm yêu cầu chuyển phòng hoặc trả phòng trước thời hạn hợp đồng. Các
yêu cầu này được hệ thống tiếp nhận và chuyển đến người quản lý ký túc xá để xem xét.
Đối với yêu cầu đăng ký chuyển phòng, người quản lý tiến hành đánh giá lý do chuyển
phòng cũng như tình trạng phòng ở hiện tại của ký túc xá. Trong trường hợp yêu cầu
được chấp thuận, người quản lý sắp xếp phòng mới phù hợp và hệ thống cập nhật thông
tin phòng ở của sinh viên, đồng thời điều chỉnh các thông tin liên quan trong hợp đồng
nội trú. Sau khi quá trình cập nhật hoàn tất, sinh viên nhận được thông báo về phòng ở
mới thông qua hệ thống. Nếu yêu cầu chuyển phòng không được chấp thuận, hệ thống
sẽ gửi thông báo từ chối và nêu rõ lý do để sinh viên nắm được thông tin.
Đối với yêu cầu đăng ký trả phòng trước hạn, người quản lý thực hiện kiểm tra tình
trạng phòng ở và công nợ của sinh viên, bao gồm các khoản chi phí chưa thanh toán
như tiền điện, nước hoặc các khoản phí khác. Trong trường hợp sinh viên còn công nợ,
hệ thống yêu cầu sinh viên hoàn tất nghĩa vụ tài chính trước khi tiếp tục quy trình trả


phòng. Sau khi các điều kiện được đáp ứng, người quản lý xác nhận trả phòng và hệ
thống tiến hành kết thúc hợp đồng nội trú, đồng thời cập nhật trạng thái phòng để sẵn
sàng cho việc bố trí sinh viên khác trong các kỳ tiếp theo.

2.4.3 Nghiệp vụ cuối kỳ nội trú

```
Hình 2.6: Quy trình nghiệp vụ gia hạn/ kết thúc hợp đồng
```
Khi thời hạn hợp đồng nội trú sắp kết thúc, hệ thống tự động kiểm tra và gửi thông
báo đến sinh viên. Tại thời điểm này, sinh viên có thể lựa chọn một trong hai phương án:
tiếp tục đăng ký ở nội trú cho kỳ tiếp theo hoặc kết thúc việc ở nội trú.
Trong trường hợp sinh viên có nhu cầu ở tiếp, người quản lý tạo kỳ đăng ký nội trú
mới và hệ thống mở đợt đăng ký tương ứng. Sinh viên thực hiện lại quy trình đăng ký
theo kỳ mới như ở đầu kỳ.
Ngược lại, nếu sinh viên không tiếp tục ở nội trú, sinh viên xác nhận trả phòng. Người
quản lý tiến hành kiểm tra tình trạng phòng và công nợ trước khi xác nhận kết thúc hợp
đồng. Sau đó, hệ thống cập nhật trạng thái phòng về sẵn sàng khai thác cho các kỳ đăng
ký tiếp theo.


# Chương 3. Phân tích hệ thống

## 3.1 Sơ đồ Use Case và đặc tả

3.1.1 Mô hình Use Case tổng quan

```
Hình 3.7: Use Case tổng quan
```

3.1.2 Mô hình Use Case hệ thống

```
Hình 3.8: Use Case quản lý tài khoản
```
```
Tên Use Case Đăng ký (Hình 3.8).
Mô tả Người dùng tạo tài khoản mới để truy cập hệ thống.
Tác nhân Người dùng (Người quản lý / Sinh viên).
Tiền điều kiện Người dùng chưa có tài khoản.
Điều kiện kích hoạt Người dùng muốn đăng ký tài khoản để sử dụng hệ
thống.
Hậu điều kiện Tài khoản mới được tạo và lưu trong cơ sở dữ liệu.
```

Luồng chính

1. Người dùng chọn chức năng “Đăng ký”.
2. Hệ thống hiển thị biểu mẫu yêu cầu nhập thông
    tin.
3. Người dùng nhập thông tin cá nhân, mật khẩu,
    các thông tin cần thiết.
4. Hệ thống kiểm tra tính hợp lệ dữ liệu.
5. Hệ thống tạo tài khoản mới.
Luồng thay thế Không có.
Luồng ngoại lệ 4a. Email đã tồn tại.
4a1. Hệ thống thông báo lỗi và yêu cầu người dùng nhập
lại thông tin.
4a2. Quay lại bước 3.
Bảng 3.1: Đặc tả Use Case Đăng ký

Tên Use Case Đăng nhập (Hình 3.8).
Mô tả Người dùng đăng nhập vào hệ thống để sử dụng các chức
năng được cấp phép.
Tác nhân Người dùng.
Tiền điều kiện Người dùng đã có tài khoản.
Điều kiện kích hoạt Người dùng muốn sử dụng các chức năng trong hệ thống.
Hậu điều kiện Người dùng được chuyển đến giao diện chính của hệ
thống.
Luồng chính 1. Người dùng chọn chức năng "Đăng nhập".

2. Người dùng nhập tài khoản, mật khẩu.
3. Hệ thống kiểm tra thông tin.
4. Đăng nhập thành công.


Luồng thay thế 2a. Người dùng chọn "Quên mật khẩu".
2a1. Chuyển sang Use Case "Quên mật khẩu".
Luồng ngoại lệ 3a. Tài khoản hoặc mật khẩu sai.
3a1. Hệ thống thông báo lỗi.
3a2. Quay lại bước 2.
3a3. Sai quá số lần và thông báo khóa tạm thời.
Bảng 3.2: Đặc tả Use Case Đăng nhập

Tên Use Case Quên mật khẩu (Hình 3.8).
Mô tả Người dùng khôi phục mật khẩu khi quên mật khẩu
đăng nhập.
Tác nhân Người dùng.
Tiền điều kiện Người dùng có tài khoản hợp lệ trong hệ thống.
Điều kiện kích hoạt Người dùng không nhớ mật khẩu và muốn khôi phục tài
khoản.
Hậu điều kiện Mật khẩu được đặt lại và người dùng có thể sử dụng lại
tài khoản.
Luồng chính 1. Người dùng chọn chức năng "Quên mật khẩu".

2. Người dùng nhập email/tài khoản.
3. Hệ thống gửi mã OTP qua email.
4. Người dùng nhập mã OTP nhận được.
5. Người dùng nhập mật khẩu mới.
6. Hệ thống cập nhật mật khẩu thành công.
Luồng thay thế 5a. Người dùng chọn "Gửi lại OTP".
5a1. Hệ thống gửi lại mã OTP.
Luồng ngoại lệ 6b. Mã OTP sai.
6b1. Hệ thống thông báo lỗi "Mã OTP không đúng".
6b2. Quay lại bước 4.
6b3. Sai quá 3 lần và quy trình bị khóa tạm thời.
Bảng 3.3: Đặc tả Use Case Quên mật khẩu


Tên Use Case Cập nhật tài khoản (Hình 3.8).
Mô tả Người dùng chỉnh sửa thông tin cá nhân trong tài khoản
của mình.
Tác nhân Người dùng.
Tiền điều kiện Người dùng đã đăng nhập vào hệ thống.
Điều kiện kích hoạt Người dùng muốn thay đổi thông tin tài khoản cá nhân.
Hậu điều kiện Thông tin tài khoản được cập nhật trong cơ sở dữ liệu.
Luồng chính

1. Người dùng chọn chức năng "Cập nhật tài khoản".
2. Người dùng sửa thông tin cần thay đổi.
3. Hệ thống kiểm tra tính hợp lệ của thông tin.
4. Hệ thống lưu thông tin thành công.
Luồng thay thế 2a. Người dùng không thay đổi gì.
2a1. Hệ thống quay lại giao diện trước đó.
Luồng ngoại lệ 3a. Thông tin không hợp lệ.
3a1. Hệ thống thông báo lỗi "Thông tin không hợp lệ".
3a2. Quay lại bước 2 để người dùng chỉnh sửa lại.
Bảng 3.4: Đặc tả Use Case Cập nhật tài khoản

Tên Use Case Đổi mật khẩu (Hình 3.8).
Mô tả Người dùng thay đổi mật khẩu hiện tại của tài khoản.
Tác nhân Người dùng.
Tiền điều kiện Người dùng đã đăng nhập vào hệ thống.
Điều kiện kích hoạt Người dùng muốn thay đổi mật khẩu hiện tại.
Hậu điều kiện Mật khẩu được cập nhật thành công trong hệ thống.
Luồng chính 1. Người dùng chọn chức năng "Đổi mật khẩu".

2. Hệ thống hiển thị biểu mẫu đổi mật khẩu.
3. Người dùng nhập mật khẩu hiện tại và mật khẩu mới.
4. Hệ thống kiểm tra tính hợp lệ.
5. Hệ thống lưu mật khẩu mới và thông báo thành công.
Luồng thay thế 3a. Người dùng hủy thao tác đổi mật khẩu.


3a1. Hệ thống quay lại giao diện trước đó.
Luồng ngoại lệ 4a. Người dùng nhập sai mật khẩu hiện tại.
4a1. Hệ thống thông báo lỗi "Mật khẩu hiện tại không
đúng".
4a2. Quay lại bước 3.
4b. Người dùng nhập mật khẩu mới không hợp lệ.
4b1. Hệ thống thông báo yêu cầu nhập lại.
4b2. Quay lại bước 3.
Bảng 3.5: Đặc tả Use Case Đổi mật khẩu

Tên Use Case Đăng xuất (Hình 3.8).
Mô tả Người dùng kết thúc phiên làm việc hiện tại và thoát
khỏi tài khoản.
Tác nhân Người dùng.
Tiền điều kiện Người dùng đang đăng nhập vào hệ thống.
Điều kiện kích hoạt Người dùng muốn thoát khỏi tài khoản hiện tại.
Hậu điều kiện Phiên làm việc kết thúc, hệ thống trở về màn hình đăng
nhập.
Luồng chính

1. Người dùng chọn chức năng "Đăng xuất".
2. Hệ thống hiển thị hộp thoại yêu cầu xác nhận đăng
    xuất.
3. Người dùng xác nhận đăng xuất.
4. Hệ thống kết thúc phiên làm việc và chuyển về màn
    hình đăng nhập.
Luồng thay thế 2a. Người dùng hủy thao tác đăng xuất.
2a1. Hệ thống giữ nguyên phiên làm việc và trở về giao
diện trước đó.
Luồng ngoại lệ Không có.

```
Bảng 3.6: Đặc tả Use Case Đăng xuất
```

3.1.3 Mô hình Use Case của người quản lý

```
Hình 3.9: Use Case quản lý danh mục
```
```
Tên Use Case Tra cứu sinh viên (Hình 3.9).
Mô tả Cho phép người quản lý tìm kiếm hồ sơ sinh viên cụ thể
trong hệ thống dựa trên các tiêu chí như mã sinh viên
hoặc họ tên.
Tác nhân Người quản lý.
```

Tiền điều kiện Người quản lý đã đăng nhập và vào giao diện Quản lý
sinh viên.
Điều kiện kích hoạt Người quản lý muốn tìm kiếm một sinh viên cụ thể để
xem hoặc sửa thông tin.
Hậu điều kiện Danh sách sinh viên thỏa mãn điều kiện tìm kiếm được
hiển thị.
Luồng chính

1. Người dùng chọn chức năng "Quản lý sinh viên".
2. Hệ thống hiển thị danh sách toàn bộ sinh viên.
3. Người dùng nhập từ khóa (Mã SV, Tên) vào ô tìm
    kiếm và nhấn "Tra cứu".
4. Hệ thống lọc và hiển thị kết quả tương ứng.
Luồng thay thế 3a. Người dùng để trống ô tìm kiếm.
3a1. Hệ thống giữ nguyên hiển thị danh sách toàn bộ
sinh viên.
Luồng ngoại lệ 4a. Không tìm thấy sinh viên nào trùng khớp.
4a1. Hệ thống thông báo "Không tìm thấy kết quả".
4a2. Quay lại bước 3.
Bảng 3.7: Đặc tả Use Case Tra cứu sinh viên

Tên Use Case Thêm sinh viên (Hình 3.9).
Mô tả Chức năng cho phép tạo mới một hồ sơ sinh viên và lưu
trữ vào cơ sở dữ liệu của ký túc xá.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đang ở giao diện Quản lý sinh viên.
Điều kiện kích hoạt Người quản lý muốn nhập dữ liệu cho sinh viên mới vào
ở.
Hậu điều kiện Hồ sơ sinh viên mới được lưu vào hệ thống.


Luồng chính

1. Người dùng chọn chức năng "Thêm sinh viên".
2. Hệ thống hiển thị biểu mẫu nhập thông tin.
3. Người dùng điền đầy đủ thông tin cá nhân của sinh
    viên.
4. Hệ thống kiểm tra tính hợp lệ của dữ liệu.
5. Hệ thống lưu thông tin và thông báo thành công.
Luồng thay thế 3a. Người dùng chọn "Hủy bỏ".
3a1. Quay về màn hình danh sách sinh viên.
Luồng ngoại lệ 4a. Mã sinh viên đã tồn tại.
4a1. Hệ thống báo lỗi trùng mã.
4a2. Quay lại bước 3.
Bảng 3.8: Đặc tả Use Case Thêm sinh viên

Tên Use Case Chỉnh sửa thông tin sinh viên (Hình 3.9).
Mô tả Cho phép cập nhật, thay đổi thông tin cá nhân hoặc
trạng thái lưu trú của một sinh viên đã có trong hệ
thống.
Tác nhân Người quản lý.
Tiền điều kiện Sinh viên cần sửa đã được tìm thấy thông qua chức năng
"Tra cứu sinh viên".
Điều kiện kích hoạt Người quản lý muốn cập nhật lại thông tin sai lệch hoặc
thay đổi thông tin sinh viên.
Hậu điều kiện Thông tin sinh viên được cập nhật mới trong hệ thống.


Luồng chính

1. Người dùng chọn sinh viên cần sửa từ danh sách kết
    quả tra cứu.
2. Người dùng chọn chức năng "Chỉnh sửa thông tin
    sinh viên".
3. Hệ thống hiển thị form thông tin chi tiết của sinh
    viên.
4. Người dùng thay đổi các trường dữ liệu cần thiết.
5. Hệ thống lưu thay đổi và thông báo thành công.
Luồng thay thế 4a. Người dùng chọn "Hủy".
4a1. Hệ thống không lưu thay đổi.
4a2. Quay lại màn hình danh sách.
Luồng ngoại lệ 5a. Dữ liệu cập nhật không hợp lệ.
5a1. Hệ thống báo lỗi.
5a2. Quay lại bước 4.
Bảng 3.9: Đặc tả Use Case Chỉnh sửa thông tin sinh viên

Tên Use Case Tra cứu phòng (Hình 3.9).
Mô tả Tìm kiếm thông tin phòng dựa trên số phòng, khu nhà
hoặc tình trạng phòng (trống/đầy).
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã vào giao diện Quản lý phòng.
Điều kiện kích hoạt Người quản lý muốn tìm một phòng cụ thể để kiểm tra
hoặc cập nhật.
Hậu điều kiện Thông tin phòng cần tìm được hiển thị.
Luồng chính

1. Người dùng chọn chức năng "Quản lý phòng".
2. Hệ thống hiển thị danh sách các phòng.
3. Người dùng nhập số phòng hoặc chọn khu nhà để lọc.
4. Hệ thống hiển thị danh sách phòng phù hợp.
Luồng thay thế 3a. Người dùng chọn bộ lọc "Phòng còn trống".
3a1. Hệ thống chỉ hiển thị các phòng chưa đủ người.


Luồng ngoại lệ 4a. Không tìm thấy phòng nào.
4a1. Hệ thống báo "Không có dữ liệu".
4a2. Quay lại bước 3.
Bảng 3.10: Đặc tả Use Case Tra cứu phòng

Tên Use Case Thêm phòng (Hình 3.9).
Mô tả Khai báo một phòng ở mới trong hệ thống quản lý ký
túc xá.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đang ở giao diện Quản lý phòng.
Điều kiện kích hoạt Người quản lý muốn thêm phòng mới vào danh sách
quản lý.
Hậu điều kiện Phòng mới được tạo trên hệ thống.
Luồng chính 1. Người dùng chọn chức năng "Thêm phòng".

2. Hệ thống hiển thị biểu mẫu thêm phòng.
3. Người dùng nhập tên phòng, khu vực, sức chứa tối
    đa, giá tiền.
4. Hệ thống kiểm tra dữ liệu.
5. Hệ thống lưu phòng mới và thông báo thành công.
Luồng thay thế 3a. Người dùng chọn "Hủy".
3a1. Quay lại danh sách phòng.
Luồng ngoại lệ 4a. Tên phòng đã tồn tại trong khu vực.
4a1. Hệ thống báo lỗi trùng tên.
4a2. Quay lại bước 3.
Bảng 3.11: Đặc tả Use Case Thêm phòng

Tên Use Case Tra cứu vật tư (Hình 3.9).
Mô tả Cho phép người quản lý tìm kiếm các thiết bị, vật tư
trong kho hoặc tại các phòng dựa trên tên hoặc mã vật
tư.


Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã đăng nhập và vào giao diện Quản lý
vật tư.
Điều kiện kích hoạt Người quản lý muốn kiểm tra tình trạng hoặc số lượng
của một loại vật tư cụ thể.
Hậu điều kiện Danh sách vật tư thỏa mãn điều kiện tìm kiếm được
hiển thị.
Luồng chính 1. Người dùng chọn chức năng "Quản lý vật tư".

2. Hệ thống hiển thị danh sách toàn bộ vật tư hiện có.
3. Người dùng nhập tên vật tư hoặc chọn loại vật tư để
    lọc.
4. Hệ thống hiển thị kết quả tương ứng.
Luồng thay thế 3a. Người dùng muốn xem chi tiết một vật tư.
3a1. Người dùng chọn vào tên vật tư trong danh sách.
3a2. Hệ thống hiển thị thông tin chi tiết (Use Case Xem
thông tin vật tư).
Luồng ngoại lệ 4a. Không tìm thấy vật tư nào.
4a1. Hệ thống thông báo "Không có dữ liệu".
4a2. Quay lại bước 3.
Bảng 3.12: Đặc tả Use Case Tra cứu vật tư

Tên Use Case Chỉnh sửa thông tin vật tư (Hình 3.9).
Mô tả Cập nhật lại thông tin của vật tư như số lượng còn lại,
tình trạng hư hỏng hoặc vị trí lắp đặt.
Tác nhân Người quản lý.
Tiền điều kiện Vật tư cần sửa đã được xác định từ danh sách hoặc qua
chức năng tra cứu.
Điều kiện kích hoạt Người quản lý muốn ghi nhận sự thay đổi về trạng thái
vật tư (ví dụ: báo hỏng, chuyển vị trí).
Hậu điều kiện Thông tin vật tư được cập nhật mới trong hệ thống.


Luồng chính

1. Người dùng chọn vật tư cần sửa từ danh sách.
2. Người dùng chọn chức năng "Chỉnh sửa".
3. Hệ thống hiển thị thông tin hiện tại của vật tư.
4. Người dùng cập nhật các thông tin thay đổi (Tình
    trạng, Số lượng...).
5. Hệ thống lưu thay đổi và thông báo thành công.
Luồng thay thế 4a. Người dùng chọn "Hủy".
4a1. Hệ thống giữ nguyên thông tin cũ.
4a2. Quay lại màn hình danh sách.
Luồng ngoại lệ 5a. Dữ liệu nhập vào không hợp lệ.
5a1. Hệ thống báo lỗi.
5a2. Quay lại bước 4.
Bảng 3.13: Đặc tả Use Case Chỉnh sửa thông tin vật tư

Tên Use Case Xóa vật tư (Hình 3.9).
Mô tả Loại bỏ thông tin vật tư khỏi hệ thống trong trường hợp
thanh lý hoặc nhập sai.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã chọn vật tư cần xóa từ danh sách.
Điều kiện kích hoạt Người quản lý muốn loại bỏ vật tư không còn sử dụng
được khỏi danh sách quản lý.
Hậu điều kiện Vật tư bị xóa khỏi cơ sở dữ liệu (hoặc đánh dấu đã thanh
lý).
Luồng chính 1. Người dùng chọn vật tư cần xóa từ danh sách.

2. Người dùng nhấn nút "Xóa vật tư".
3. Hệ thống hiển thị thông báo xác nhận "Bạn có chắc
    chắn muốn xóa?".
4. Người dùng chọn "Đồng ý".
5. Hệ thống thực hiện xóa và cập nhật lại danh sách.
Luồng thay thế 4a. Người dùng chọn "Không".


4a1. Hệ thống hủy lệnh xóa.
4a2. Quay lại màn hình danh sách.
Luồng ngoại lệ 5a. Vật tư đang được gán cho một phòng hoặc phiếu
mượn chưa trả.
5a1. Hệ thống báo lỗi ràng buộc dữ liệu.
5a2. Yêu cầu xử lý ràng buộc trước khi xóa.
Bảng 3.14: Đặc tả Use Case Xóa vật tư

Tên Use Case Báo cáo thống kê (Hình 3.9).
Mô tả Cho phép người quản lý tạo và xem các báo cáo thống
kê tổng hợp về hoạt động của ký túc xá.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã đăng nhập hệ thống.
Điều kiện kích hoạt Người quản lý muốn xem báo cáo thống kê và chọn chức
năng "Báo cáo thống kê".
Hậu điều kiện Báo cáo được hiển thị hoặc xuất file nếu hệ thống hỗ
trợ.
Luồng chính 1. Người quản lý chọn chức năng "Báo cáo thống kê".

2. Hệ thống hiển thị các loại báo cáo (theo thời gian,
    theo khu vực).
3. Người quản lý chọn loại báo cáo.
4. Hệ thống yêu cầu nhập thông tin tham số.
5. Người quản lý nhập tham số và xác nhận.
6. Hệ thống xử lý dữ liệu và tạo báo cáo.
7. Hệ thống hiển thị báo cáo.
Luồng thay thế 6. Không có dữ liệu để thống kê.
6a1. Hệ thống không tìm thấy dữ liệu tương ứng.
6a2. Hệ thống thông báo "Không có dữ liệu".
6a3. Quay lại bước 5.
Luồng ngoại lệ Không có.


```
Bảng 3.15: Đặc tả Use Case Báo cáo thống kê
```
```
Hình 3.10: Use Case quản lý đăng ký
```
Tên Use Case Xử lý yêu cầu đăng ký phòng (Hình 3.10).
Mô tả Người quản lý xem xét và xử lý các yêu cầu đăng ký
phòng của sinh viên (duyệt hoặc từ chối).
Tác nhân Người quản lý.
Tiền điều kiện Có danh sách các yêu cầu đăng ký phòng từ sinh viên
đang ở trạng thái chờ duyệt.
Điều kiện kích hoạt Người quản lý muốn duyệt hoặc từ chối đơn đăng ký
của sinh viên.
Hậu điều kiện Yêu cầu được xử lý (Duyệt/Từ chối), hợp đồng và hóa
đơn được tạo nếu được duyệt.


Luồng chính

1. Người dùng chọn chức năng "Xử lý yêu cầu đăng ký
    phòng".
2. Hệ thống hiển thị danh sách các yêu cầu đang chờ xử
    lý.
3. Người dùng chọn một yêu cầu cụ thể để xem chi tiết.
4. Hệ thống hiển thị thông tin sinh viên và nguyện vọng
    đăng ký.
5. Người dùng kiểm tra thông tin và chọn "Duyệt đăng
    ký".
6. Hệ thống tự động lập hợp đồng và lập hóa đơn tiền
    phòng.
7. Hệ thống cập nhật trạng thái yêu cầu thành "Đã
    duyệt"và gửi thông báo cho sinh viên.
Luồng thay thế 5a. Người dùng từ chối yêu cầu.
5a1. Người dùng chọn "Từ chối".
5a2. Hệ thống yêu cầu nhập lý do từ chối.
5a3. Hệ thống cập nhật trạng thái "Đã từ chối"và gửi
thông báo.
Luồng ngoại lệ 6a. Hết phòng trống loại yêu cầu trong quá trình duyệt.
6a1. Hệ thống báo lỗi không thể lập hợp đồng do hết
phòng.
6a2. Quay lại bước 2.
Bảng 3.16: Đặc tả Use Case Xử lý yêu cầu đăng ký phòng

Tên Use Case Xử lý đăng ký chuyển phòng (Hình 3.10).
Mô tả Người quản lý xem xét và xử lý các yêu cầu chuyển
phòng của sinh viên.
Tác nhân Người quản lý.
Tiền điều kiện Có yêu cầu chuyển phòng từ sinh viên đang chờ xử lý.


Điều kiện kích hoạt Người quản lý muốn xem xét việc chuyển phòng cho sinh
viên.
Hậu điều kiện Sinh viên được cập nhật sang phòng mới hoặc yêu cầu
bị từ chối.
Luồng chính 1. Người dùng chọn chức năng "Xử lý đăng ký chuyển

```
phòng".
```
2. Hệ thống hiển thị danh sách yêu cầu chuyển phòng.
3. Người dùng chọn yêu cầu cần xử lý.
4. Hệ thống hiển thị lý do chuyển và tình trạng phòng
    đích.
5. Người dùng chọn "Duyệt chuyển phòng".
6. Hệ thống cập nhật thông tin phòng mới cho sinh viên
    và điều chỉnh các khoản phí chênh lệch.
Luồng thay thế 5a. Người dùng từ chối chuyển phòng.
5a1. Người dùng chọn "Từ chối"và nhập lý do.
5a2. Hệ thống thông báo kết quả cho sinh viên.
Luồng ngoại lệ 4a. Phòng đích đã đầy bởi yêu cầu khác trước đó.
4a1. Hệ thống cảnh báo phòng không còn trống.
4a2. Quay lại bước 2.
Bảng 3.17: Đặc tả Use Case Xử lý đăng ký chuyển phòng

Tên Use Case Xử lý đăng ký trả phòng (Hình 3.10).
Mô tả Người quản lý xử lý yêu cầu trả phòng của sinh viên,
thực hiện kiểm tra phòng và quyết toán tài chính.
Tác nhân Người quản lý.
Tiền điều kiện Sinh viên đã gửi yêu cầu trả phòng và đang chờ quyết
toán.
Điều kiện kích hoạt Người quản lý muốn hoàn tất thủ tục trả phòng và thanh
lý hợp đồng cho sinh viên.


Hậu điều kiện Hợp đồng chấm dứt, hóa đơn công nợ được quyết toán
xong.
Luồng chính

1. Người dùng chọn chức năng "Xử lý đăng ký trả
    phòng".
2. Hệ thống hiển thị danh sách sinh viên đăng ký trả
    phòng.
3. Người dùng chọn sinh viên cần xử lý.
4. Người dùng nhập các thông tin kiểm tra phòng (hư
    hại tài sản, chỉ số điện nước cuối).
5. Hệ thống tính toán và thực hiện "Quyết toán hóa
    đơn"(tổng kết nợ/hoàn tiền).
6. Người dùng xác nhận hoàn tất trả phòng.
7. Hệ thống cập nhật trạng thái phòng thành "Trống"và
    lưu trữ hồ sơ trả phòng.
Luồng thay thế 6a. Sinh viên chưa hoàn thành nghĩa vụ tài chính.
6a1. Người dùng đánh dấu hồ sơ "Chưa hoàn tất".
6a2. Hệ thống gửi thông báo nhắc nhở sinh viên thanh
toán.
Luồng ngoại lệ 5a. Lỗi tính toán hóa đơn.
5a1. Hệ thống báo lỗi dữ liệu.
5a2. Quay lại bước 4.
Bảng 3.18: Đặc tả Use Case Xử lý đăng ký trả phòng

Tên Use Case Gia hạn hợp đồng (Hình 3.10).
Mô tả Người quản lý xem xét và xử lý các yêu cầu gia hạn hợp
đồng thuê phòng của sinh viên.
Tác nhân Người quản lý.
Tiền điều kiện Có yêu cầu gia hạn từ sinh viên sắp hết hạn hợp đồng.
Điều kiện kích hoạt Người quản lý muốn xét duyệt cho sinh viên tiếp tục ở
lại.


Hậu điều kiện Thời hạn hợp đồng của sinh viên được kéo dài.
Luồng chính

1. Người dùng chọn chức năng "Quản lý gia hạn hợp
    đồng".
2. Hệ thống hiển thị danh sách đơn xin gia hạn.
3. Người dùng xem xét lịch sử vi phạm và điểm rèn
    luyện của sinh viên.
4. Người dùng chọn "Duyệt gia hạn".
5. Hệ thống cập nhật ngày hết hạn mới cho hợp đồng
    và tạo hóa đơn gia hạn.
Luồng thay thế 3a. Sinh viên không đủ điều kiện gia hạn.
3a1. Người dùng chọn "Từ chối".
3a2. Hệ thống chấm dứt hợp đồng đúng thời hạn cũ và
gửi thông báo từ chối.
Luồng ngoại lệ Không có.

```
Bảng 3.19: Đặc tả Use Case Gia hạn hợp đồng
```

```
Hình 3.11: Use Case quản lý dịch vụ
```
Tên Use Case Tra cứu sự cố (Hình 3.11).
Mô tả Tìm kiếm và lọc danh sách các sự cố cơ sở vật chất đã
được sinh viên báo cáo để theo dõi tiến độ xử lý.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã vào giao diện Quản lý sự cố.
Điều kiện kích hoạt Người quản lý muốn tìm các sự cố chưa xử lý hoặc theo
khu vực cụ thể.
Hậu điều kiện Danh sách sự cố thỏa mãn điều kiện lọc được hiển thị.


Luồng chính

1. Người dùng chọn chức năng "Quản lý sự cố".
2. Hệ thống hiển thị danh sách tất cả sự cố.
3. Người dùng nhập mã sự cố hoặc chọn bộ lọc trạng
    thái (Mới/Đang xử lý/Hoàn thành).
4. Hệ thống hiển thị kết quả lọc.
Luồng thay thế 3a. Người dùng muốn xem chi tiết.
3a1. Người dùng chọn vào một dòng sự cố.
3a2. Chuyển sang Use Case Xem thông tin sự cố.
Luồng ngoại lệ 4a. Không tìm thấy sự cố phù hợp.
4a1. Hệ thống báo "Không tìm thấy kết quả".
4a2. Quay lại bước 3.
Bảng 3.20: Đặc tả Use Case Tra cứu sự cố

Tên Use Case Cập nhật thông tin sự cố (Hình 3.11).
Mô tả Thay đổi trạng thái xử lý của sự cố (ví dụ: chuyển từ
"Mới tiếp nhận"sang "Đang sửa chữa"hoặc "Đã xong").
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đang xem chi tiết một sự cố cụ thể.
Điều kiện kích hoạt Người quản lý muốn cập nhật tiến độ sau khi đã phân
công thợ hoặc sửa xong.
Hậu điều kiện Trạng thái sự cố được cập nhật, hệ thống gửi thông báo
cho sinh viên liên quan.
Luồng chính 1. Người dùng chọn chức năng "Cập nhật thông tin sự

```
cố".
```
2. Hệ thống hiển thị trạng thái hiện tại và ô nhập ghi
    chú.
3. Người dùng chọn trạng thái mới và nhập ghi chú.
4. Người dùng nhấn "Lưu".
5. Hệ thống lưu trạng thái và gửi thông báo cho sinh
    viên báo cáo.


Luồng thay thế 3a. Người dùng chọn "Hủy".
3a1. Quay lại màn hình chi tiết sự cố.
Luồng ngoại lệ Không có

```
Bảng 3.21: Đặc tả Use Case Cập nhật thông tin sự cố
```
Tên Use Case Thêm, xóa kênh chat (Hình 3.11).
Mô tả Quản lý việc tạo mới các nhóm chat cộng đồng (theo
tầng, theo tòa nhà) hoặc xóa các nhóm không còn hoạt
động.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đang ở giao diện Quản lý kênh chat.
Điều kiện kích hoạt Người quản lý muốn tổ chức lại các kênh giao tiếp cho
sinh viên.
Hậu điều kiện Kênh chat mới được tạo hoặc kênh cũ bị xóa.
Luồng chính
(Thêm)

1. Người dùng chọn chức năng "Thêm kênh chat".
2. Hệ thống yêu cầu nhập tên kênh và mô tả.
3. Người dùng nhập thông tin.
4. Hệ thống tạo kênh mới và hiển thị trên danh sách.
Luồng thay thế
(Xóa)

1a. Người dùng chọn chức năng "Xóa kênh chat"trên
một kênh cụ thể.
1a1. Hệ thống hỏi xác nhận.
1a2. Người dùng chọn "Đồng ý".
1a3. Hệ thống xóa kênh và dữ liệu tin nhắn liên quan.
Luồng ngoại lệ 3a. Tên kênh bị trùng.
3a1. Hệ thống báo lỗi tên tồn tại.
3a2. Quay lại bước 2.
Bảng 3.22: Đặc tả Use Case Thêm, xóa kênh chat

Tên Use Case Kiểm duyệt nội dung (Hình 3.11).


Mô tả Cho phép người quản lý xem và xóa các tin nhắn vi
phạm quy tắc cộng đồng trong các kênh chat.
Tác nhân Người quản lý.
Tiền điều kiện Người quản lý đã chọn và truy cập vào một kênh chat
cụ thể.
Điều kiện kích hoạt Người quản lý phát hiện nội dung không phù hợp (spam,
ngôn từ thù ghét...).
Hậu điều kiện Tin nhắn vi phạm bị gỡ bỏ khỏi hệ thống.
Luồng chính 1. Người dùng chọn tin nhắn cần xử lý.

2. Hệ thống hiển thị các tùy chọn (Xóa, Cảnh cáo thành
    viên).
3. Người dùng chọn chức năng "Xóa tin nhắn".
4. Hệ thống xóa tin nhắn và hiển thị thông báo "Tin
    nhắn đã bị gỡ bởi quản trị viên".
Luồng thay thế 3a. Người dùng chọn "Cảnh cáo thành viên".
3a1. Hệ thống gửi thông báo cảnh cáo đến tài khoản
sinh viên vi phạm.
Luồng ngoại lệ Không có.

```
Bảng 3.23: Đặc tả Use Case Kiểm duyệt nội dung
```
Tên Use Case Tạo hóa đơn điện nước (Hình 3.11).
Mô tả Người quản lý tạo hóa đơn điện nước hàng tháng cho
các phòng trong ký túc xá dựa trên chỉ số tiêu thụ.
Tác nhân Người quản lý.
Tiền điều kiện Đã đến kỳ ghi số điện nước hàng tháng.
Điều kiện kích hoạt Người quản lý muốn tính toán và phát hành hóa đơn
cho các phòng.
Hậu điều kiện Hóa đơn mới được tạo và lưu vào hệ thống.


Luồng chính

1. Người dùng chọn chức năng "Tạo hóa đơn điện nước".
2. Người dùng chọn tòa, phòng, tháng năm.
3. Hệ thống yêu cầu cập nhật đơn giá hiện hành (nếu
    có thay đổi).
4. Người dùng nhập chỉ số điện/nước cũ và mới của
    phòng.
5. Hệ thống tự động tính toán tổng tiền dựa trên chỉ số
    tiêu thụ và đơn giá.
6. Người dùng kiểm tra và chọn "Lưu hóa đơn".
7. Hệ thống lưu hóa đơn và cập nhật trạng thái "Chưa
    thanh toán"cho phòng tương ứng.
Luồng thay thế 3a. Đơn giá không thay đổi.
3a1. Hệ thống sử dụng đơn giá mặc định trong cấu hình.
6a. Người dùng phát hiện sai sót.
6a1. Người dùng chọn "Chỉnh sửa hóa đơn".
6a2. Quay lại bước 3 để nhập lại chỉ số.
Luồng ngoại lệ 4a. Chỉ số mới nhỏ hơn chỉ số cũ.
4a1. Hệ thống cảnh báo lỗi logic.
4a2. Yêu cầu nhập lại bước 3.
Bảng 3.24: Đặc tả Use Case Tạo hóa đơn điện nước

Tên Use Case Chỉnh sửa hóa đơn (Hình 3.11).
Mô tả Cho phép người quản lý thay đổi thông tin chi tiết của
một hóa đơn điện nước đã tạo (như chỉ số điện, nước,
đơn giá) trong trường hợp có sai sót hoặc cần điều chỉnh.
Tác nhân Người quản lý.
Tiền điều kiện Hóa đơn cần sửa đã tồn tại trong hệ thống và chưa được
thanh toán (hoặc tùy chính sách cho phép sửa).
Điều kiện kích hoạt Người quản lý phát hiện sai sót trong hóa đơn và muốn
cập nhật lại số liệu chính xác.


Hậu điều kiện Thông tin hóa đơn được cập nhật và tổng tiền được tính
toán lại.
Luồng chính

1. Người dùng chọn hóa đơn cần sửa từ danh sách quản
    lý hóa đơn.
2. Người dùng chọn chức năng "Chỉnh sửa hóa đơn".
3. Hệ thống hiển thị biểu mẫu chứa thông tin hiện tại
    của hóa đơn.
4. Người dùng nhập lại các chỉ số điện/nước hoặc đơn
    giá cần thay đổi.
5. Hệ thống tự động tính toán lại tổng tiền dựa trên số
    liệu mới.
6. Người dùng nhấn nút "Lưu cập nhật".
7. Hệ thống lưu thông tin mới và thông báo thành công.
Luồng thay thế 4a. Người dùng chọn "Hủy bỏ".
4a1. Hệ thống giữ nguyên dữ liệu cũ.
4a2. Quay về màn hình danh sách hóa đơn.
Luồng ngoại lệ Không có.

```
Bảng 3.25: Đặc tả Use Case Chỉnh sửa hóa đơn
```

3.1.4 Mô hình Use Case của sinh viên

```
Hình 3.12: Use Case quản lý thông tin sinh viên
```
```
Tên Use Case Xem thông tin sinh viên (Hình 3.12).
Mô tả Cho phép sinh viên xem lại hồ sơ cá nhân, thông tin liên
lạc và trạng thái lưu trú của mình trên hệ thống.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đã đăng nhập thành công vào hệ thống.
Điều kiện kích hoạt Sinh viên muốn kiểm tra thông tin cá nhân.
Hậu điều kiện Thông tin chi tiết được hiển thị cho sinh viên.
Luồng chính
```
1. Sinh viên chọn chức năng "Quản lý thông tin sinh
    viên".
2. Hệ thống hiển thị menu các tùy chọn.
3. Sinh viên chọn "Xem thông tin sinh viên".
4. Hệ thống truy xuất và hiển thị thông tin sinh viên
    (Mã SV, Họ tên, Lớp, Phòng đang ở, SĐT, Email...).
Luồng thay thế 3a. Sinh viên muốn sửa đổi thông tin.
3a1. Sinh viên chọn nút "Chỉnh sửa".
3a2. Chuyển sang Use Case Chỉnh sửa thông tin sinh
viên.
Luồng ngoại lệ Không có.
Bảng 3.26: Đặc tả Use Case Xem thông tin sinh viên


Tên Use Case Chỉnh sửa thông tin sinh viên (Hình 3.12).
Mô tả Cho phép sinh viên tự cập nhật một số thông tin cá
nhân cho phép (như số điện thoại, email, địa chỉ quê
quán).
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đang ở giao diện xem thông tin cá nhân.
Điều kiện kích hoạt Sinh viên thay đổi thông tin liên lạc hoặc phát hiện
thông tin sai lệch.
Hậu điều kiện Thông tin mới được cập nhật vào cơ sở dữ liệu.
Luồng chính 1. Sinh viên chọn chức năng "Chỉnh sửa thông tin sinh

```
viên".
```
2. Hệ thống hiển thị biểu mẫu với thông tin hiện tại có
    thể chỉnh sửa.
3. Sinh viên nhập thông tin mới.
4. Sinh viên nhấn "Lưu thay đổi".
5. Hệ thống kiểm tra định dạng dữ liệu.
6. Hệ thống lưu và thông báo cập nhật thành công.
Luồng thay thế 3a. Sinh viên chọn "Hủy bỏ".
3a1. Hệ thống giữ nguyên thông tin cũ.
3a2. Quay lại màn hình xem thông tin.
Luồng ngoại lệ 5a. Số điện thoại hoặc Email sai định dạng.
5a1. Hệ thống báo lỗi tại trường tương ứng.
5a2. Quay lại bước 3.
Bảng 3.27: Đặc tả Use Case Chỉnh sửa thông tin sinh viên


```
Hình 3.13: Use Case danh mục đăng ký
```
Tên Use Case Đăng ký phòng (Hình 3.13).
Mô tả Sinh viên thực hiện đăng ký phòng mới trong ký túc xá
khi chưa có chỗ ở hoặc đủ điều kiện đăng ký.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đã đăng nhập và chưa có phòng (hoặc đủ điều
kiện đăng ký mới).
Điều kiện kích hoạt Sinh viên muốn đăng ký chỗ ở mới trong ký túc xá.
Hậu điều kiện Yêu cầu đăng ký phòng được tạo và lưu vào hệ thống.


Luồng chính

1. Sinh viên chọn chức năng "Đăng ký phòng".
2. Hệ thống hiển thị danh sách các phòng khả dụng và
    biểu mẫu đăng ký.
3. Sinh viên chọn loại phòng và nhập thông tin đăng ký
    (thời gian, nguyện vọng).
4. Hệ thống kiểm tra tình trạng phòng và tính hợp lệ
    của thông tin.
5. Hệ thống tạo hồ sơ đăng ký và gửi thông báo chờ
    duyệt.
Luồng thay thế 4a. Phòng đã hết chỗ.
4a1. Hệ thống thông báo hết phòng và gợi ý vào danh
sách chờ.
4a2. Sinh viên xác nhận chuyển vào danh sách chờ.
4a3. Hệ thống lưu sinh viên vào danh sách chờ (Kích
hoạt Use Case mở rộng: Chuyển vào danh sách chờ).
Luồng ngoại lệ 4b. Sinh viên đang có hợp đồng chưa kết thúc.
4b1. Hệ thống báo lỗi không thể đăng ký mới.
4b2. Quay lại bước 2.
Bảng 3.28: Đặc tả Use Case Đăng ký phòng

Tên Use Case Thanh toán hóa đơn tiền phòng (Hình 3.13).
Mô tả Sinh viên thực hiện thanh toán hóa đơn tiền phòng sau
khi yêu cầu đăng ký phòng đã được duyệt.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên có yêu cầu đăng ký phòng đã được duyệt và
đang ở trạng thái chờ thanh toán.
Điều kiện kích hoạt Sinh viên muốn thanh toán lệ phí để hoàn tất thủ tục
nhận phòng.
Hậu điều kiện Hóa đơn được thanh toán, trạng thái đăng ký chuyển
sang "Đã thanh toán".


Luồng chính

1. Người dùng chọn chức năng "Thanh toán hóa đơn
    tiền phòng".
2. Hệ thống hiển thị thông tin chi tiết hóa đơn (số tiền,
    kỳ hạn, số phòng) và các phương thức thanh toán.
3. Người dùng chọn phương thức thanh toán và xác
    nhận.
4. Hệ thống hiển thị hướng dẫn thanh toán.
5. Người dùng thực hiện thao tác chuyển khoản trên
    cổng thanh toán.
6. Hệ thống nhận xác nhận từ cổng thanh toán và cập
    nhật trạng thái hóa đơn thành công.
Luồng thay thế Không có.
Luồng ngoại lệ không có.

```
Bảng 3.29: Đặc tả Use Case Thanh toán hóa đơn tiền phòng
```
Tên Use Case Xem trạng thái đăng ký (Hình 3.13).
Mô tả Sinh viên kiểm tra trạng thái các yêu cầu đăng ký
(phòng/chuyển phòng/gia hạn) và thực hiện các bước
tiếp theo.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đã gửi yêu cầu đăng ký phòng/chuyển
phòng/gia hạn.
Điều kiện kích hoạt Sinh viên muốn kiểm tra kết quả đăng ký, thanh toán
tiền hoặc lấy hợp đồng.
Hậu điều kiện Sinh viên nắm được trạng thái hồ sơ, hoặc hoàn tất
thanh toán/nhận hợp đồng.
Luồng chính 1. Sinh viên chọn chức năng "Xem trạng thái đăng ký".

2. Hệ thống hiển thị trạng thái hiện tại của hồ sơ (Đang
    chờ/Đã duyệt/Đã hủy).
Luồng thay thế 2a. Trạng thái là "Đã duyệt - Chờ thanh toán".


2a1. Sinh viên chọn chức năng "Thanh toán hóa đơn
tiền phòng".
2a2. Hệ thống xử lý thanh toán (Kích hoạt Use Case:
Thanh toán hóa đơn tiền phòng).
2b. Trạng thái là "Đã thanh toán/Hoàn tất".
2b1. Sinh viên chọn chức năng "Nhận hợp đồng".
2b2. Hệ thống hiển thị hoặc cho phép tải về hợp đồng
(Kích hoạt Use Case: Nhận hợp đồng).
2c. Sinh viên muốn hủy yêu cầu.
2c1. Sinh viên chọn chức năng "Hủy đăng ký".
2c2. Hệ thống cập nhật trạng thái hồ sơ sang "Đã hủy".
Luồng ngoại lệ Không có.

```
Bảng 3.30: Đặc tả Use Case Xem trạng thái đăng ký
```
Tên Use Case Đăng ký chuyển phòng (Hình 3.13).
Mô tả Sinh viên thực hiện yêu cầu chuyển từ phòng hiện tại
sang phòng khác trong ký túc xá.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đang ở trong ký túc xá và có hợp đồng hợp lệ.
Điều kiện kích hoạt Sinh viên muốn chuyển sang một phòng khác.
Hậu điều kiện Yêu cầu chuyển phòng được gửi lên hệ thống.
Luồng chính

1. Sinh viên chọn chức năng "Đăng ký chuyển phòng".
2. Hệ thống hiển thị thông tin phòng hiện tại và danh
    sách phòng trống.
3. Sinh viên chọn phòng muốn chuyển đến và nhập lý
    do.
4. Hệ thống kiểm tra điều kiện chuyển phòng.
5. Hệ thống lưu yêu cầu chuyển phòng và gửi thông báo
    chờ duyệt.
Luồng thay thế 4a. Phòng muốn chuyển đến đã hết chỗ.


4a1. Hệ thống thông báo phòng đã đầy và cập nhật trạng
thái hủy xét duyệt.
Luồng ngoại lệ 4b. Sinh viên chưa thanh toán hết nợ cũ.
4b1. Hệ thống báo lỗi yêu cầu thanh toán công nợ trước
khi chuyển.
4b2. Quay lại bước 2.
Bảng 3.31: Đặc tả Use Case Đăng ký chuyển phòng

Tên Use Case Đăng ký trả phòng (Hình 3.13).
Mô tả Sinh viên thực hiện thủ tục chấm dứt hợp đồng và trả
phòng khi rời khỏi ký túc xá.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đang ở ký túc xá.
Điều kiện kích hoạt Sinh viên muốn chấm dứt hợp đồng và rời khỏi ký túc
xá.
Hậu điều kiện Hợp đồng được thanh lý, hồ sơ trả phòng hoàn tất.
Luồng chính

1. Sinh viên chọn chức năng "Đăng ký trả phòng".
2. Hệ thống hiển thị thông tin hợp đồng và công nợ hiện
    tại (tiền điện nước, phí phạt...).
3. Hệ thống yêu cầu thanh toán dư nợ (Include Use
    Case: Thanh toán hóa đơn dư nợ).
4. Sinh viên xác nhận ngày trả phòng.
5. Hệ thống cập nhật trạng thái hồ sơ sang "Chờ bàn
    giao phòng".
Luồng thay thế 3a. Sinh viên không có dư nợ.
3a1. Hệ thống bỏ qua bước thanh toán và chuyển sang
bước 4.
Luồng ngoại lệ 3b. Thanh toán thất bại (tài khoản không đủ tiền/lỗi
cổng thanh toán).
3b1. Hệ thống báo lỗi và không cho phép hoàn tất trả
phòng.


```
3b2. Quay lại bước 3.
Bảng 3.32: Đặc tả Use Case Đăng ký trả phòng
```
Tên Use Case Gia hạn hợp đồng (Hình 3.13).
Mô tả Sinh viên thực hiện yêu cầu gia hạn hợp đồng thuê phòng
khi hợp đồng hiện tại sắp hết hạn.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên có hợp đồng sắp hết hạn.
Điều kiện kích hoạt Sinh viên muốn tiếp tục ở lại ký túc xá trong kỳ tới.
Hậu điều kiện Yêu cầu gia hạn được ghi nhận trong hệ thống.
Luồng chính 1. Sinh viên chọn chức năng "Gia hạn hợp đồng".

2. Hệ thống hiển thị thông tin hợp đồng sắp hết hạn.
3. Sinh viên chọn thời gian muốn gia hạn.
4. Hệ thống kiểm tra chỉ tiêu và điều kiện gia hạn.
5. Hệ thống lưu yêu cầu gia hạn và gửi thông báo chờ
    duyệt.
Luồng thay thế 4a. Sinh viên không đủ điều kiện gia hạn (do vi phạm
nội quy).
4a1. Hệ thống thông báo từ chối gia hạn và lý do.
4a2. Kết thúc Use Case.
Luồng ngoại lệ Không có.

```
Bảng 3.33: Đặc tả Use Case Gia hạn hợp đồng
```

```
Hình 3.14: Use Case thanh toán hóa đơn điện nước
```
Tên Use Case Thanh toán hóa đơn điện nước (Hình 3.14).
Mô tả Chức năng cho phép sinh viên tìm kiếm và xem thông
tin nợ cước điện nước của phòng mình thông qua việc
chọn tòa nhà và phòng.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đã đăng nhập vào hệ thống.
Điều kiện kích hoạt Sinh viên muốn kiểm tra số tiền điện nước cần đóng.
Hậu điều kiện Thông tin hóa đơn chi tiết của phòng được hiển thị.
Luồng chính 1. Sinh viên chọn chức năng "Thanh toán hóa đơn điện

```
nước".
```
2. Hệ thống hiển thị danh sách các tòa nhà (Include Use
    Case: Chọn tòa).
3. Sinh viên chọn tòa nhà đang ở.
4. Hệ thống hiển thị danh sách các phòng thuộc tòa nhà
    (Include Use Case: Chọn phòng).
5. Sinh viên chọn phòng của mình.
6. Hệ thống hiển thị thông tin hóa đơn và số tiền cần
    thanh toán.
Luồng thay thế 6a. Phòng không có dư nợ (đã thanh toán hết).


6a1. Hệ thống thông báo "Không có hóa đơn cần thanh
toán".
6a2. Kết thúc luồng.
Luồng ngoại lệ 4a. Không tải được danh sách phòng.
4a1. Hệ thống báo lỗi kết nối.
4a2. Quay lại bước 3.
Bảng 3.34: Đặc tả Use Case Thanh toán hóa đơn điện nước

Tên Use Case Thực hiện thanh toán hóa đơn (Hình 3.14).
Mô tả Sinh viên tiến hành chọn phương thức và chuyển tiền để
thanh toán hóa đơn.
Tác nhân Sinh viên.
Tiền điều kiện Hóa đơn chưa thanh toán đang được hiển thị trên màn
hình.
Điều kiện kích hoạt Sinh viên nhấn nút "Thanh toán ngay"trên giao diện
xem hóa đơn.
Hậu điều kiện Hóa đơn được cập nhật trạng thái "Đã thanh toán".
Luồng chính 1. Sinh viên nhấn nút "Thanh toán".

2. Hệ thống yêu cầu chọn phương thức thanh toán
    (Include Use Case: Chọn phương thức thanh toán).
3. Sinh viên chọn phương thức.
4. Hệ thống hiển thị thông tin chuyển khoản hoặc mã
    QR.
5. Sinh viên thực hiện giao dịch chuyển tiền.
6. Hệ thống xác nhận giao dịch thành công và cập nhật
    trạng thái hóa đơn.
Luồng thay thế 3a. Sinh viên muốn xem hướng dẫn chi tiết trước.
3a1. Hệ thống hiển thị các bước hướng dẫn thanh toán.
5a. Sinh viên hủy giao dịch.
5a1. Hệ thống quay lại màn hình xem hóa đơn.
Luồng ngoại lệ 6a. Giao dịch bị lỗi từ phía ngân hàng.


```
6a1. Hệ thống thông báo "Thanh toán thất bại".
6a2. Quay lại bước 3.
Bảng 3.35: Đặc tả Use Case Thực hiện thanh toán hóa đơn
```
```
Hình 3.15: Use Case báo cáo sự cố và kênh chat
```
Tên Use Case Báo cáo sự cố (Hình 3.15).
Mô tả Chức năng cho phép sinh viên báo cáo sự cố về hỏng
hóc cơ sở vật chất hoặc vấn đề an ninh thông qua biểu
mẫu khai báo.
Tác nhân Sinh viên.
Tiền điều kiện Sinh viên đã đăng nhập vào hệ thống.
Điều kiện kích hoạt Sinh viên muốn báo cáo hỏng hóc cơ sở vật chất hoặc
vấn đề an ninh.
Hậu điều kiện Thông tin sự cố được ghi nhận và gửi đến người quản
lý.


Luồng chính

1. Người dùng chọn chức năng "Báo cáo sự cố".
2. Hệ thống hiển thị biểu mẫu khai báo.
3. Người dùng nhập thông tin sự cố (địa điểm, mô tả,
    hình ảnh minh họa).
4. Hệ thống kiểm tra dữ liệu nhập.
5. Hệ thống lưu thông tin và tạo mã theo dõi sự cố.
Luồng thay thế 3a. Người dùng muốn xem lịch sử báo cáo.
3a1. Người dùng chọn "Xem danh sách sự cố đã báo".
3a2. Hệ thống hiển thị danh sách lịch sử.
Luồng ngoại lệ 4a. Thiếu thông tin bắt buộc.
4a1. Hệ thống báo lỗi thiếu thông tin.
4a2. Quay lại bước 3.
Bảng 3.36: Đặc tả Use Case Báo cáo sự cố

Tên Use Case Kênh chat (Hình 3.15).
Mô tả Cho phép người dùng truy cập vào các nhóm cộng đồng
để xem lịch sử trò chuyện và gửi tin nhắn trao đổi thông
tin.
Tác nhân Sinh viên, Người quản lý.
Tiền điều kiện Người dùng đã đăng nhập và là thành viên của ít nhất
một kênh chat.
Điều kiện kích hoạt Người dùng muốn giao tiếp, trao đổi thông tin với các
thành viên khác trong ký túc xá.
Hậu điều kiện Tin nhắn mới được gửi đi và hiển thị trong cuộc trò
chuyện.


Luồng chính

1. Người dùng chọn chức năng "Kênh chat"trên thanh
    menu.
2. Hệ thống tải và hiển thị nội dung các tin nhắn cũ
    trong nhóm.
3. Người dùng nhập nội dung tin nhắn vào ô soạn thảo.
4. Người dùng nhấn nút "Gửi".
5. Hệ thống kiểm tra nội dung và hiển thị tin nhắn mới
    lên màn hình chat của tất cả thành viên.
Luồng thay thế 3a. Người dùng muốn gửi hình ảnh/tệp đính kèm.
3a1. Người dùng chọn biểu tượng đính kèm và tải tệp
lên.
3a2. Hệ thống hiển thị tệp trong khung soạn thảo.
Luồng ngoại lệ 2a. Người dùng chưa tham gia nhóm nào.
2a1. Hệ thống thông báo danh sách trống.
2a2. Kết thúc luồng.
5a. Gửi tin nhắn thất bại (Lỗi mạng).
5a1. Hệ thống báo lỗi "Không thể gửi tin nhắn".
5a2. Cho phép người dùng nhấn gửi lại.
Bảng 3.37: Đặc tả Use Case Kênh chat


## 3.2 Sơ đồ hoạt động

```
Hình 3.16: Sơ đồ hoạt động người dùng đăng ký trên hệ thống
```
```
Hình 3.17: Sơ đồ hoạt động người dùng đăng nhập hệ thống
```

Hình 3.18: Sơ đồ hoạt động người dùng thay đổi mật khẩu


Hình 3.19: Sơ đồ hoạt động người dùng quên mật khẩu


Hình 3.20: Sơ đồ hoạt động người quản lý thêm phòng mới


Hình 3.21: Sơ đồ hoạt động người quản lý chỉnh sửa thông tin phòng


Hình 3.22: Sơ đồ hoạt động người quản lý tạo kỳ đăng ký phòng mới


Hình 3.23: Sơ đồ hoạt động người quản lý chỉnh sửa kỳ đăng ký phòng mới


Hình 3.24: Sơ đồ hoạt động người dùng xem và chỉnh sửa thông tin cá nhân


Hình 3.25: Sơ đồ hoạt động quy trình đăng ký phòng nội trú


Hình 3.26: Sơ đồ hoạt động quy trình trả phòng


Hình 3.27: Sơ đồ hoạt động quy trình đăng ký chuyển phòng


Hình 3.28: Sơ đồ hoạt động quy trình gia hạn hợp đồng nội trú


Hình 3.29: Sơ đồ hoạt động người quản lý tạo hóa đơn điện nước


Hình 3.30: Sơ đồ hoạt động sinh viên tra cứu và thanh toán hóa đơn điện nước


Hình 3.31: Sơ đồ hoạt động sinh viên báo cáo sự cố


Hình 3.32: Sơ đồ hoạt động người quản lý xử lý sự cố


Hình 3.33: Sơ đồ hoạt động gửi và nhận tin nhắn trong kênh chat


## 3.3 Sơ đồ lớp

```
Hình 3.34: Sơ đồ lớp
```

# Chương 4: Thiết kế hệ thống

## 4.1 Thiết kế dữ liệu

```
Hình 4.1: Sơ đồ quan hệ dữ liệu
```
Chi tiết các bảng trong sơ đồ quan hệ dữ liệu:

1. Bảng Users
Bảng Users lưu trữ thông tin xác thực và thông tin cơ bản của toàn bộ người dùng trong
hệ thống (bao gồm sinh viên và người quản lý).


```
Tên trường Kiểu dữ liệu PK FK Diễn giải
user_id INT X Mã định danh duy nhất của người
dùng
username VARCHAR(50) Tên đăng nhập hệ thống
password VARCHAR(255) Mật khẩu (đã mã hóa)
full_name VARCHAR(100) Họ và tên đầy đủ
email VARCHAR(100) Địa chỉ email liên hệ
phone VARCHAR(15) Số điện thoại
birth_date DATE Ngày sinh
avatar VARCHAR(255) Đường dẫn ảnh đại diện
is_active BOOLEAN Trạng thái hoạt động của tài
khoản
gender VARCHAR(10) Giới tính
date_joined DATETIME Ngày tham gia hệ thống
user_type VARCHAR(20) Loại người dùng (ví dụ: Sinh
viên/Quản lý)
last_login DATETIME Thời điểm đăng nhập gần nhất
Bảng 4.38: Mô tả dữ liệu bảng users
```
2. Bảng Students
Bảng Students lưu trữ thông tin chi tiết của sinh viên, liên kết với bảng Users.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
student_id INT X Mã định danh hồ sơ sinh viên
student_code VARCHAR(20) Mã số sinh viên (MSSV)
class_name VARCHAR(50) Tên lớp sinh hoạt
department VARCHAR(100) Khoa/Viện đào tạo
intake VARCHAR(20) Khóa học (ví dụ: K65, K66)
CCCD VARCHAR(20) Số Căn cước công dân
ethnicity VARCHAR(50) Dân tộc
```

```
personal_email VARCHAR(100) Email cá nhân (khác email
trường)
user_id INT X Tham chiếu đến Users.user_id
permanent_address TEXT Địa chỉ thường trú
nationality VARCHAR(50) Quốc tịch
priority_group VARCHAR(50) Đối tượng ưu tiên (nếu có)
Bảng 4.39: Mô tả dữ liệu bảng students
```
3. Bảng Managers
Bảng Managers lưu trữ thông tin chi tiết của nhân viên quản lý ký túc xá.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
manager_id INT X Mã định danh hồ sơ quản lý
user_id INT X Tham chiếu đến Users.user_id
employee_code VARCHAR(20) Mã nhân viên
role VARCHAR(50) Vai trò/Chức vụ (ví dụ: Trưởng
nhà, Bảo vệ)
personal_email VARCHAR(100) Email cá nhân
CCCD VARCHAR(20) Số Căn cước công dân
Bảng 4.40: Mô tả dữ liệu bảng managers
```
4. Bảng Relatives
Bảng Relatives lưu trữ thông tin người thân/người bảo hộ của sinh viên để liên hệ khi
khẩn cấp.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
relative_id INT X Mã định danh người thân
student_id INT X Tham chiếu đến
Students.student_id
full_name VARCHAR(100) Họ tên người thân
```

```
relationship VARCHAR(50) Mối quan hệ (ví dụ: Bố, Mẹ,
Anh/Chị...)
phone VARCHAR(15) Số điện thoại liên hệ
address TEXT Địa chỉ liên hệ
Bảng 4.41: Mô tả dữ liệu bảng relatives
```
5. Bảng Waitlists
Bảng Waitlists quản lý danh sách sinh viên đăng ký chờ xét duyệt vào phòng hoặc
chuyển phòng.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
waitlist_id INT X Mã đơn đăng ký
student_id INT X Sinh viên đăng ký, tham chiếu đến
Students.student_id
request_type VARCHAR(50) Loại yêu cầu (ví dụ: Đăng ký mới,
Chuyển phòng)
status VARCHAR(20) Trạng thái (ví dụ: Chờ duyệt, Đã
duyệt, Từ chối)
desired_room_id INT Mã phòng mong muốn (nếu có)
reason TEXT Lý do đăng ký
created_at DATETIME Ngày tạo đơn
processed_at DATETIME Ngày xử lý đơn
note TEXT Ghi chú của người quản lý
Bảng 4.42: Mô tả dữ liệu bảng waitlists
```
6. Bảng Buildings
Bảng Buildings lưu trữ danh sách các tòa nhà trong khu ký túc xá.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
building_id INT X Mã tòa nhà
name VARCHAR(50) Tên tòa nhà (ví dụ: B1, B2)
```

```
total_floors INT Tổng số tầng
Bảng 4.43: Mô tả dữ liệu bảng buildings
```
7. Bảng Rooms
Bảng Rooms lưu trữ thông tin chi tiết các phòng ở trong từng tòa nhà.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
room_id INT X Mã phòng
room_number VARCHAR(10) Số phòng (ví dụ: 301, 405)
kind_of_room VARCHAR(50) Loại phòng (ví dụ: Thường, Dịch
vụ)
capacity INT Sức chứa tối đa (số người)
current_occupancy INT Số người hiện đang ở
price DECIMAL Giá phòng cơ bản
status VARCHAR(20) Trạng thái (ví dụ: Trống, Đầy,
Đang sửa)
building_id INT X Thuộc tòa nhà nào, tham chiếu
đến Buildings.building_id
Bảng 4.44: Mô tả dữ liệu bảng rooms
```
8. Bảng RegistrationPeriods
Bảng RegistrationPeriods quản lý các đợt mở đăng ký phòng ký túc xá.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
period_id INT X Mã đợt đăng ký
name VARCHAR(100) Tên đợt (ví dụ: Đăng ký Kì 1
2024)
started_date DATE Ngày bắt đầu hiệu lực ở
end_date DATE Ngày kết thúc hiệu lực ở
open_date DATETIME Thời gian mở cổng đăng ký
close_date DATETIME Thời gian đóng cổng đăng ký
```

```
is_active BOOLEAN Trạng thái kích hoạt
Bảng 4.45: Mô tả dữ liệu bảng registrationperiods
```
9. Bảng Contracts
Bảng Contracts lưu trữ hợp đồng thuê phòng giữa sinh viên và ký túc xá.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
contract_id INT X Mã hợp đồng
student_id INT X Sinh viên thuê, tham chiếu đến
Students.student_id
room_id INT X Phòng thuê, Tham chiếu đến
Rooms.room_id
created_date DATE Ngày lập hợp đồng
status VARCHAR(20) Trạng thái (ví dụ: Hiệu lực, Hết
hạn, Hủy)
deposit_amount DECIMAL Tiền cọc
period_id INT X Thuộc đợt đăng ký
nào, tham chiếu đến
RegistrationPeriods.period_id
Bảng 4.46: Mô tả dữ liệu bảng contracts
```
10. Bảng Bills
Bảng Bills quản lý các hóa đơn thanh toán (tiền phòng, điện nước).

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
bill_id INT X Mã hóa đơn
student_id INT X Sinh viên cần thanh toán, tham
chiếu đến Students.student_id
title VARCHAR(100) Tiêu đề hóa đơn
type VARCHAR(50) Loại hóa đơn (ví dụ: Điện
nước/Phòng)
```

```
total_amount DECIMAL Tổng số tiền
created_date DATETIME Ngày tạo hóa đơn
deadline_date DATE Hạn thanh toán
payment_status VARCHAR(20) Trạng thái (ví dụ: Chưa thanh
toán, Đã thanh toán)
payment_method VARCHAR(50) Phương thức thanh toán
payment_date DATETIME Ngày thực thanh toán
contract_id INT X Liên kết hợp đồng, tham chiếu
đến Contracts.contract_id
Bảng 4.47: Mô tả dữ liệu bảng bills
```
11. Bảng UtilityReadings
Bảng UtilityReadings lưu trữ chỉ số điện nước hàng tháng của từng phòng.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
reading_id INT X Mã bản ghi chỉ số
room_id INT X Phòng được ghi nhận, tham chiếu
đến Rooms.room_id
month INT Tháng ghi nhận
year INT Năm ghi nhận
electric_unit_price DECIMAL Đơn giá điện
electric_old INT Chỉ số điện cũ
electric_new INT Chỉ số điện mới
confirmed_by INT X Người chốt số, tham chiếu đến
Managers.manager_id
water_unit_price DECIMAL Đơn giá nước
water_old INT Chỉ số nước cũ
water_new INT Chỉ số nước mới
bill_id INT X Tham chiếu đến Bills.bill_id
Bảng 4.48: Mô tả dữ liệu bảng utilityreadings
```

12. Bảng IncidentReports
Bảng IncidentReports lưu trữ các báo cáo sự cố cơ sở vật chất từ sinh viên.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
report_id INT X Mã báo cáo sự cố
room_id INT X Phòng xảy ra sự cố, tham chiếu
đến Rooms.room_id
title VARCHAR(100) Tiêu đề sự cố
description TEXT Mô tả chi tiết
image_url VARCHAR(255) Ảnh minh họa sự cố
status VARCHAR(20) Trạng thái xử lý
created_at DATETIME Thời gian báo cáo
resolved_at DATETIME Thời gian khắc phục xong
cost DECIMAL Chi phí sửa chữa (nếu có)
handle_id INT X Người quản lý xử lý, tham chiếu
đến Managers.manager_id
Bảng 4.49: Mô tả dữ liệu bảng incidentreports
```
13. Bảng AssetTypes
Bảng AssetTypes gồm danh mục các loại tài sản có trong ký túc xá.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
type_id INT X Mã loại tài sản
name VARCHAR(100) Tên tài sản (ví dụ: Bàn, Ghế,
Giường...)
unit VARCHAR(20) Đơn vị tính (ví dụ: Cái, Chiếc,
Bộ)
price DECIMAL Giá trị tài sản
total_quantity INT Tổng số lượng tài sản
stock_quantity INT Số lượng còn trong kho
description TEXT Mô tả tài sản
Bảng 4.50: Mô tả dữ liệu bảng assettypes
```

14. Bảng RoomAssets
Bảng RoomAssets quản lý việc phân bổ tài sản vào từng phòng cụ thể.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
asset_id INT X Mã tài sản tại phòng
room_id INT X Thuộc phòng nào, tham chiếu đến
Rooms.room_id
type_id INT X Loại tài sản nào, tham chiếu đến
AssetTypes.type_id
quantity INT Số lượng cấp phát
condition VARCHAR(50) Tình trạng (ví dụ: Tốt, Hỏng
nhẹ...)
assigned_date DATE Ngày cấp phát
Bảng 4.51: Mô tả dữ liệu bảng roomassets
```
15. Bảng ChatChannels
Bảng ChatChannels lưu trữ thông tin các nhóm chat hoặc kênh chat cộng đồng.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
channel_id INT X Mã kênh chat
name VARCHAR(100) Tên kênh chat
type VARCHAR(50) Loại kênh (ví dụ: Phòng, Tầng,
Chung)
related_id INT X ID liên quan (ID phòng/tòa nhà)
Bảng 4.52: Mô tả dữ liệu bảng chatchannels
```
16. Bảng ChannelMembers
Bảng ChannelMembers lưu trữ danh sách thành viên trong từng kênh chat.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
cm_id INT X Mã bản ghi
```

```
channel_id INT X Mã kênh chat, tham chiếu đến
ChatChannels.channel_id
user_id INT X Mã thành viên tham gia, tham
chiếu đến Users.user_id
joined_at DATETIME Thời gian tham gia
Bảng 4.53: Mô tả dữ liệu bảng channelmembers
```
17. Bảng Messages
Bảng Messages lưu trữ nội dung tin nhắn trao đổi trong các kênh.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
message_id INT X Mã tin nhắn
channel_id INT X Gửi vào kênh nào, tham chiếu đến
ChatChannels.channel_id
sender_id INT X Người gửi, tham chiếu đến
Users.user_id
content TEXT Nội dung tin nhắn
message_type VARCHAR(20) Loại tin (ví dụ: Text, Image, File)
attachment_url VARCHAR(255) Đường dẫn file đính kèm
sent_at DATETIME Thời gian gửi
is_flagged BOOLEAN Cờ báo cáo vi phạm
Bảng 4.54: Mô tả dữ liệu bảng messages
```
18. Bảng MessagesReports
Bảng MessagesReports lưu trữ các báo cáo vi phạm tiêu chuẩn cộng đồng đối với tin
nhắn.

```
Tên trường Kiểu dữ liệu PK FK Diễn giải
mreport_id INT X Mã báo cáo
message_id INT X Tin nhắn bị báo cáo, tham chiếu
đến Messages.message_id
```

```
reporter_id INT X Người báo cáo, tham chiếu đến
ChannelMembers.cm_id
reason TEXT Lý do báo cáo
status VARCHAR(20) Trạng thái xử lý (ví dụ: Đang chờ
xử lý, Đã xử lý)
created_at DATETIME Thời gian tạo báo cáo
Bảng 4.55: Mô tả dữ liệu bảng messagesreports
```
## 4.2 Thiết kế giao diện

4.2.1 Giao diện hệ thống

```
Hình 4.2: Giao diện đăng nhập
```

```
Hình 4.3: Giao diện đăng ký
```
Hình 4.4: Giao diện quên mật khẩu


Hình 4.5: Giao diện đặt lại mật khẩu

```
Hình 4.6: Giao diện trang chủ
```

4.2.2 Giao diện sinh viên

```
Hình 4.7: Giao diện thông tin tài khoản
```
```
Hình 4.8: Giao diện đăng ký phòng
```

Hình 4.9: Giao diện xác nhận đăng ký phòng

```
Hình 4.10: Giao diện thanh toán tiền phòng
```

Hình 4.11: Giao diện xem đơn đăng ký phòng

```
Hình 4.12: Giao diện đăng ký chuyển phòng
```

```
Hình 4.13: Giao diện nhập lý do chuyển phòng
```
Hình 4.14: Giao diện xem đơn đăng ký chuyển phòng


Hình 4.15: Giao diện đăng ký trả phòng

```
Hình 4.16: Giao diện báo cáo sự cố
```

```
Hình 4.17: Giao diện xem sự cố báo cáo
```
Hình 4.18: Giao diện xem hóa đơn điện nước


Hình 4.19: Giao diện thanh toán hóa đơn

```
Hình 4.20: Giao diện kênh chat
```

4.2.3 Giao diện người quản lý

```
Hình 4.21: Giao diện quản lý phòng
```
```
Hình 4.22: Giao diện tạo kỳ đăng ký
```

```
Hình 4.23: Giao diện xem kỳ đăng ký
```
Hình 4.24: Giao diện xem chi tiết kỳ đăng ký


Hình 4.25: Giao diện xử lý yêu cầu đăng ký phòng

```
Hình 4.26: Giao diện nhập lý do từ chối
```

Hình 4.27: Giao diện xử lý yêu cầu đăng ký chuyển phòng

```
Hình 4.28: Giao diện xử lý yêu cầu trả phòng
```

Hình 4.29: Giao diện xem danh sách hóa đơn

```
Hình 4.30: Giao diện xem chi tiết hóa đơn
```

Hình 4.31: Giao diện tạo hóa đơn điện nước

```
Hình 4.32: Giao diện xử lý sự cố
```

