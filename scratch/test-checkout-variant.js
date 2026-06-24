const fetch = require('node-fetch');

async function testCheckout() {
  const payload = {
    fullName: "Diep Test Khach Hang",
    email: "dieptest@no-email.remak.vn",
    phone: "0987654321",
    address: "Số 10 Thanh Xuân, Quận Thanh Xuân, Hà Nội",
    note: "Đơn hàng test đối khớp biến thể tự động",
    paymentMethod: "cod",
    items: [
      {
        id: 113, // Bông Khoáng Rockwool Thái Lan Dạng Cuộn (ID thực tế ở local DB)
        variantId: 33, // Variant ID local
        name: "Bông Khoáng Rockwool Thái Lan Dạng Cuộn - >10 - 0.5x1m2 - 1430 - D80",
        quantity: 2,
        price: 545000
      }
    ]
  };

  console.log('Đang gửi request checkout giả lập đến Local API (http://localhost:4000/api/orders/checkout)...');
  
  try {
    const res = await fetch('http://localhost:4000/api/orders/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const json = await res.json();
    console.log('\n--- KẾT QUẢ PHẢN HỒI TỪ API WEB LOCAL ---');
    console.log(JSON.stringify(json, null, 2));

    if (json.orderNumber) {
      console.log(`\n🎉 Test thành công! Đơn hàng được tạo tại local: ${json.orderNumber}`);
      console.log(`👉 Hãy kiểm tra mã Báo giá (BG) được trả về từ ERPNext nhé.`);
    }
  } catch (err) {
    console.error('Lỗi khi gửi request test checkout:', err.message);
  }
}

testCheckout();
