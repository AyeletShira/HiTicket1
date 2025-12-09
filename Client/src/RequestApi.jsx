// import axios from 'axios';

// export const FAILED = 0, SUCCESS = 1, NOT_FOUND = 2;

// const BASE_URL = 'http://localhost:3000/api';

// function generateSessionId() {
//   // מזהה פשוט אקראי, אפשר לשפר
//   return 'sess_' + Math.random().toString(36).substring(2, 15);
// }

// export const sendRequest = async ({ method, url, params = {}, body = {}, headers = {}, skipAuth = true }) => {
//   const config = {
//     method,
//     url: `${BASE_URL}${url}`,
//     params,
//     data: body,
//     headers: {
//       'Content-Type': 'application/json',
//       ...headers,
//     },
//   };

//   if (!skipAuth) {
//     const token = localStorage.getItem("token");
//     let sessionId = localStorage.getItem("sessionId");
//     if (!token || token=='undefined') {
//       // אין טוקן, נשלח sessionId
//       if (!sessionId) {
//         sessionId = generateSessionId();
//         localStorage.setItem("sessionId", sessionId);
//       }
//       config.headers['x-session-id'] = sessionId;
//     } else {
//       // יש טוקן, שולחים רק אותו
//       config.headers['Authorization'] = `Bearer ${token}`;
//     }
//   }

//   try {
//     const response = await axios(config);
//     return { data: response.data, status: 'SUCCESS' , error:response.error };
//   } catch (error) {
//     // console.error(error);
//     // return { data: null, status: 'FAILED',error:error };
//     const message = error.response?.data?.message || "שגיאה לא צפויה";
//     return {
//       data: null,
//       status: 'FAILED',
//       error: { message } 
//   }
//   }
// };
import axios from 'axios';

export const FAILED = 0, SUCCESS = 1, NOT_FOUND = 2;

const BASE_URL = 'http://localhost:3000/api';

function generateSessionId() {
  // מזהה פשוט אקראי, אפשר לשפר
  return 'sess_' + Math.random().toString(36).substring(2, 15);
}

export const sendRequest = async ({ method, url, params = {}, body = {}, headers = {}, skipAuth = true, sendSessionId = false }) => {
  const config = {
    method,
    url: `${BASE_URL}${url}`,
    params,
    data: body,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (!skipAuth) {
    let token = localStorage.getItem("token");
    let sessionId;
    if (!token || token=="undefined") {
      sessionId = generateSessionId();
      localStorage.setItem("sessionId", sessionId);
    }

    if (token && token !== 'undefined') {
      config.headers['Authorization'] = `Bearer ${token}`;
    }

    if (sendSessionId && sessionId) {
      sessionId = localStorage.getItem("sessionId");
      config.headers['x-session-id'] = sessionId;
    }
  }


  try {
    const response = await axios(config);
    return { data: response.data, status: 'SUCCESS', error: response.error };
  } catch (error) {
    console.error( error?.response?.data?.error || error.message || "שגיאה לא ידועה");
    return { data: null, status: 'FAILED',error:error?.response?.data?.error || error.message };
    // const message = error.response?.data?.message || "שגיאה לא צפויה";
    // return {
    //   data: null,
    //   status: 'FAILED',
    //   error: { message }
    // }
  }
};