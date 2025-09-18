import axios from "axios";
import React, { useEffect, useState } from "react";
import { Table } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import { API_GETALLPOST } from "../apis";

interface Post {
  id?: number;
  title: string;
  image: string;
  date: string;
  status: boolean;
  content: string;
}

export default function ListPost() {
  const [show, setShow] = useState<boolean>(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [searchKeyword, setSearchKeyword] = useState<string>("");
  const [searchResult, setSearchResult] = useState<Post[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editPostId, setEditPostId] = useState<number | null>(null);
  const [post, setPost] = useState<Post>({
    title: "",
    image: "",
    date:
      new Date().toString() +
      "/" +
      (new Date().getMonth() + 1).toString() +
      "/" +
      new Date().getFullYear().toString(),
    status: false,
    content: "",
  });

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const getAllPost = async () => {
    try {
      const response = await axios.get(API_GETALLPOST);
      console.log("post", response);
      setPosts([...response.data]);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getAllPost();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPost({
      ...post,
      [name]: value,
    });
  };

  const handleSave = async () => {
    try {
      console.log("post", post);
      await axios.post(API_GETALLPOST, post);
      setShow(false);
      getAllPost();
    } catch (error) {
      console.log("err", error);
    }
  };

  const deletePost = async (id: number) => {
    let confirmDelete = confirm("Bạn có chắc chắn muốn xóa ko");
    if (confirmDelete) {
      await axios.delete(`http://localhost:8000/posts/${id}`);
      setPosts(
        posts.filter((item, index) => {
          return item.id != id;
        })
      );
    }
  };

  const toggleStatus = async (id: number, oldStatus: boolean) => {
    const res = await axios.patch(`http://localhost:8000/posts/${id}`, {
      status: !oldStatus,
    });
    console.log("res", res);
    getAllPost();
  };

  const handleSearch = async (keyword: string) => {
    if (!keyword.trim()) {
      getAllPost(); // load lại toàn bộ
      setIsSearching(false);
      return;
    }

    try {
      const res = await axios.get(`${API_GETALLPOST}?title_like=${keyword}`);
      setSearchResult(res.data);
      setIsSearching(true);
    } catch (error) {
      console.log("Lỗi tìm kiếm:", error);
    }
  };

    useEffect(() => {
    handleSearch(searchKeyword);
  }, [searchKeyword])
  
  const handleEdit = (item: Post) => {
    setPost(item);
    setEditPostId(item.id || null);
    setIsEdit(true);
    setShow(true);
  };

    const handleUpdate = async () => {
    try {
      await axios.put(`${API_GETALLPOST}/${editPostId}`, post);
      setShow(false);
      setIsEdit(false);
      setEditPostId(null);
      getAllPost();
    } catch (error) {
      console.log("err", error);
    }
  };

  return (
    <div>
      <h1>Danh sách các bài viết</h1>
      <input
        type="text"
        placeholder="Nhập từ khóa tìm kiếm"
        value={searchKeyword}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setSearchKeyword(e.target.value)
        }
      />
      <select name="" id="">
        <option>Lọc bài viết</option>
        <option>Đã xuất bản</option>
        <option>Chưa xuất bản</option>
      </select>
      <Button variant="primary" onClick={handleShow}>
        Thêm bài viết
      </Button>

      <Modal show={show} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Thêm bài viết mới</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3" controlId="exampleForm.ControlInput1">
              <Form.Label>Tên bài viết</Form.Label>
              <Form.Control
                type="text"
                placeholder=""
                autoFocus
                onChange={handleChange}
                name="title"
              />
              <Form.Label>Hình ảnh bài viết</Form.Label>
              <Form.Control
                type="text"
                placeholder=""
                autoFocus
                onChange={handleChange}
                name="image"
              />
            </Form.Group>
            <Form.Group
              className="mb-3"
              controlId="exampleForm.ControlTextarea1"
            >
              <Form.Label>Nội dung bài viết</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                onChange={handleChange}
                name="content"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleSave}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      <Table striped bordered hover>
        <thead>
          <tr>
            <th>STT</th>
            <th>TIÊU ĐỀ</th>
            <th>HÌNH ẢNH</th>
            <th>NGÀY VIẾT</th>
            <th>TRẠNG THÁI</th>
            <th>NỘI DUNG</th>
            <th>CHỨC NĂNG</th>
          </tr>
        </thead>
        <tbody>
          {(isSearching ? searchResult : posts).length > 0 ? (
            (isSearching ? searchResult : posts).map(
              (item: Post, index: number) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.title}</td>
                  <td>{item.image}</td>
                  <td>{item.date}</td>
                  <td>{item.status ? "Đã xuất bản" : "Chưa xuất bản"}</td>
                  <td>{item.content}</td>
                  <td>
                    <Button
                      variant="secondary"
                      onClick={() => toggleStatus(item.id, item.status)}
                    >
                      Chặn
                    </Button>
                    <Button variant="warning" onClick={() => handleEdit(item)}>Sửa</Button>
                    <Button
                      variant="danger"
                      onClick={() => deletePost(item.id)}
                    >
                      Xóa
                    </Button>
                  </td>
                </tr>
              )
            )
          ) : (
            <tr>
              <td colSpan={7}>Không có bài viết nào</td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
