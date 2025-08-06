import React, { useEffect, useRef } from 'react';

function UserVideoComponent({ streamManager }) {
  const videoRef = useRef();

  useEffect(() => {
    if (streamManager && videoRef.current) {
      streamManager.addVideoElement(videoRef.current);
    }
  }, [streamManager]);

  const getNicknameTag = () => {
    try {
      return JSON.parse(streamManager.stream.connection.data).clientData;
    } catch (err) {
      return '';
    }
  };

  return (
    <div>
      {streamManager !== undefined ? (
        <div className="video-wrapper">
          <video autoPlay={true} ref={videoRef} />
          <div className="nickname">{getNicknameTag()}</div>
        </div>
      ) : null}
    </div>
  );
}

export default UserVideoComponent;