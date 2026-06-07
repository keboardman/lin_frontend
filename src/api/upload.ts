import axios from 'axios'
import { ElMessage } from 'element-plus'

export const uploadApi = {
  upload: async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    const token = localStorage.getItem('token')
    const res = await axios.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`
      }
    })
    if (res.data.code === 200) return res.data.data
    ElMessage.error(res.data.message || '上传失败')
    throw new Error(res.data.message)
  }
}
