import 'dotenv/config';
// import fetch from 'node-fetch'; // If using Node 20+, fetch is global, so you can skip this

const userIdToDelete = 'fc979b8b-4dcb-4b4f-a573-082b85cced50';

async function deleteUser() {
  try {
    const response = await fetch('http://localhost:4000/delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userIdToDelete }),
    });

    const data = await response.json();
    console.log('Response:', data);
  } catch (err) {
    console.error('Error:', err);
  }
}

deleteUser();
