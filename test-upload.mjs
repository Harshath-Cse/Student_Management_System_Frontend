import axios from 'axios';
import FormData from 'form-data';

async function testUpload() {
    try {
        const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
            username: 'Vignesh',
            password: 'password'
        });
        const token = loginRes.data.token;
        console.log("Got token");

        const formData = new FormData();
        formData.append('name', 'Test CLI Assessment');
        formData.append('startDate', '2026-07-21');
        formData.append('endDate', '2026-07-23');
        formData.append('totalMarks', 100);

        try {
            const res = await axios.post('http://localhost:8080/api/assessments', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    ...formData.getHeaders()
                }
            });
            console.log("Success!", res.data);
        } catch (postErr) {
            console.error("POST failed:", postErr.response ? postErr.response.status : postErr.message);
            console.error(postErr.response ? postErr.response.data : '');
        }
    } catch (e) {
        console.error("Login failed:", e.response ? e.response.status : e.message);
    }
}

testUpload();
