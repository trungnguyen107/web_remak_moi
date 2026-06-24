export function Header() {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <header className="admin-header">
      <div className="admin-title">
        <span>BẠN ĐANG TÙY CHỈNH</span>
        <h2>Remak B2B</h2>
        {/* 删除: <p>mutgai.com</p> */}
      </div>
      <button className="save-btn">Lưu & Đăng</button>
    </header>
  );
}

