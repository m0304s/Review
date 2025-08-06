import React, { useState, useEffect, useRef } from 'react';
import { OpenVidu } from 'openvidu-browser';
import axios from 'axios';
import UserVideoComponent from './UserVideoComponent';
import './App.css';

// --- 설정 ---
// Spring Boot 백엔드 서버 주소
const APPLICATION_SERVER_URL = "https://i13e206.p.ssafy.io:8445/"; // 실제 백엔드 주소로 변경하세요.

// 오픈비두 서버 주소와 비밀번호 (테스트용)
const OPENVIDU_SERVER_URL = "https://i13e206.p.ssafy.io:8442/";
const OPENVIDU_SERVER_SECRET = "i13e206"; // 실제 오픈비두 Secret으로 변경하세요

function App() {
    const [session, setSession] = useState(undefined);
    const [publisher, setPublisher] = useState(undefined);
    const [subscribers, setSubscribers] = useState([]);
    
    const [mySessionId, setMySessionId] = useState('');
    const [interviewId, setInterviewId] = useState('question-uuid-123');
    const [myUserName, setMyUserName] = useState('User' + Math.floor(Math.random() * 100));
    
    const [isRecording, setIsRecording] = useState(false);
    const [recordingId, setRecordingId] = useState('');

    // 1. JWT 토큰을 위한 상태 변수 추가
    const [jwtToken, setJwtToken] = useState('');

    const OV = useRef(new OpenVidu());

    useEffect(() => {
        const handleBeforeUnload = () => leaveSession();
        window.addEventListener('beforeunload', handleBeforeUnload);
        
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            if (session) leaveSession();
            
        };
    }, [session]);

    const handleInterviewIdChange = (event) => setInterviewId(event.target.value);
    const handleUserNameChange = (event) => setMyUserName(event.target.value);
    
    // 2. JWT 토큰 입력 핸들러 추가
    const handleJwtTokenChange = (event) => setJwtToken(event.target.value);

    const joinSession = async (event) => {
        event.preventDefault();
        const newSession = OV.current.initSession();

        newSession.on('streamCreated', (event) => {
            const subscriber = newSession.subscribe(event.stream, undefined);
            setSubscribers((prev) => [...prev, subscriber]);
        });

        newSession.on('streamDestroyed', (event) => {
            setSubscribers((prev) => prev.filter((sub) => sub.stream.streamManager.stream.streamId !== event.stream.streamId));
        });

        try {
            const token = await getToken(interviewId);
            
            await newSession.connect(token, { clientData: myUserName });
            
            const newPublisher = await OV.current.initPublisherAsync(undefined, {
                audioSource: undefined, videoSource: undefined,
                publishAudio: true, publishVideo: true,
                resolution: '640x480', frameRate: 30,
                insertMode: 'APPEND', mirror: false,
            });

            newSession.publish(newPublisher);
            setPublisher(newPublisher);
            setSession(newSession);
            setMySessionId(interviewId); // 실제 접속한 세션 ID를 상태에 저장

        } catch (error) {
            console.error('세션 참여 중 오류 발생:', error);
        }
    };

    const leaveSession = () => {
        if (session) session.disconnect();
        setSession(undefined);
        setPublisher(undefined);
        setSubscribers([]);
        setIsRecording(false);
        setRecordingId('');
    };

    const startRecording = async () => {
        try {
            // 3. axios 요청에 Authorization 헤더 추가
            const response = await axios.post(
                APPLICATION_SERVER_URL + "api/recordings/start", 
                { interviewId: mySessionId },
                { 
                    headers: { 
                        'Authorization': 'Bearer ' + jwtToken,
                        'Content-Type': 'application/json'
                    } 
                }
            );

            const { sessionId, recordingId } = response.data;

            setMySessionId(sessionId); 
            setRecordingId(recordingId);
            setIsRecording(true);
            alert("녹화를 시작합니다!");

        } catch (error) {
            console.error("녹화 시작 실패:", error);
            alert("녹화 시작에 실패했습니다.");
        }
    };

    const stopRecording = async () => {
        try {
            // stopRecording에도 인증이 필요할 수 있으므로 헤더를 추가합니다.
            await axios.post(
                APPLICATION_SERVER_URL + "api/recordings/stop", 
                { recordingId: recordingId },
                { 
                    headers: { 
                        'Authorization': 'Bearer ' + jwtToken,
                        'Content-Type': 'application/json'
                    } 
                }
            );
            setIsRecording(false);
            setRecordingId('');
            alert("녹화를 중지했습니다. 잠시 후 AI 서버에서 분석이 시작됩니다.");
        } catch (error) {
            console.error("녹화 중지 실패:", error);
            alert("녹화 중지에 실패했습니다.");
        }
    };

    const getToken = async (sessionId) => {
        await createSession(sessionId);
        return await createToken(sessionId);
    };

    const createSession = async (sessionId) => {
        const response = await axios.post(
            OPENVIDU_SERVER_URL + "openvidu/api/sessions",
            { customSessionId: sessionId },
            { headers: { 'Authorization': 'Basic ' + btoa('OPENVIDUAPP:' + OPENVIDU_SERVER_SECRET), 'Content-Type': 'application/json' } }
        );
        return response.data.id;
    };

    const createToken = async (sessionId) => {
        const response = await axios.post(
            `${OPENVIDU_SERVER_URL}openvidu/api/sessions/${sessionId}/connection`,
            {},
            { headers: { 'Authorization': 'Basic ' + btoa('OPENVIDUAPP:' + OPENVIDU_SERVER_SECRET), 'Content-Type': 'application/json' } }
        );
        return response.data.token;
    };

    return (
        <div className="container">
            <h1>오픈비두(OpenVidu) 녹화 테스트</h1>
            {session === undefined ? (
                <div id="join">
                    <h2>세션 참여하기</h2>
                    <form onSubmit={joinSession}>
                        <p><label>참여자 이름: </label><input type="text" value={myUserName} onChange={handleUserNameChange} required /></p>
                        <p><label>면접 ID (질문/PT): </label><input type="text" value={interviewId} onChange={handleInterviewIdChange} required /></p>
                        {/* 4. JWT 토큰 입력 필드 UI에 추가 */}
                        <p><label>JWT 토큰: </label><input type="text" value={jwtToken} onChange={handleJwtTokenChange} required style={{ width: '400px' }} /></p>
                        <p><button type="submit">참여하기</button></p>
                    </form>
                </div>
            ) : (
                <div id="session">
                    <h2 id="session-title">{mySessionId}</h2>
                    <div id="video-container">
                        {publisher && (<div className="stream-container"><UserVideoComponent streamManager={publisher} /></div>)}
                        {subscribers.map((sub, i) => (<div key={i} className="stream-container"><UserVideoComponent streamManager={sub} /></div>))}
                    </div>
                    <div className="controls">
                        {!isRecording ? (
                            <button onClick={startRecording}>녹화 시작</button>
                        ) : (
                            <button onClick={stopRecording} className="stop-button">녹화 중지</button>
                        )}
                        <button onClick={leaveSession}>세션 나가기</button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
