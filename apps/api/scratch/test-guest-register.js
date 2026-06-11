const baseUrl = 'http://localhost:4000/api';

async function run() {
  const email = `testguest_${Date.now()}@test.com`;
  
  console.log(`\n1. Đặt hàng dạng Guest với email: ${email}`);
  const checkoutRes = await fetch(`${baseUrl}/orders/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Khách Vãng Lai Test',
      email: email,
      phone: '0901234567',
      address: '123 Test Street',
      paymentMethod: 'cod',
      items: [
        { id: 100, name: 'Sản phẩm Test', quantity: 2, price: 50000 }
      ]
    })
  });
  
  const checkoutData = await checkoutRes.json();
  console.log('-> Đặt hàng:', checkoutData);
  
  console.log(`\n2. Đăng ký tài khoản mới với đúng email đó: ${email}`);
  const regRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email,
      password: 'password123',
      fullName: 'Khách Vãng Lai Test'
    })
  });
  
  const regData = await regRes.json();
  if (regRes.status !== 201) {
    console.error('-> Lỗi đăng ký:', regData);
    return;
  }
  console.log('-> Đăng ký thành công, token:', regData.token.substring(0, 20) + '...');
  
  console.log(`\n3. Lấy danh sách đơn hàng của user vừa đăng ký...`);
  // Since our API currently uses /api/orders/customer/:email for fetching orders (which is public if you know the email, wait is it public?)
  // Let's call /api/orders/customer/:email
  const ordersRes = await fetch(`${baseUrl}/orders/customer/${encodeURIComponent(email)}`);
  const ordersData = await ordersRes.json();
  
  console.log(`-> Tìm thấy ${ordersData.length} đơn hàng.`);
  if (ordersData.length > 0) {
    console.log('-> Đơn hàng đầu tiên:', ordersData[0].order_number, '| Tổng:', ordersData[0].total_amount);
  }
  
  console.log('\n=== HOÀN TẤT TEST LUỒNG VÃNG LAI -> ĐĂNG KÝ ===');
}

run();
