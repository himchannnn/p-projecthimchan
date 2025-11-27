import React from 'react';
import Typewriter from 'typewriter-effect';

const AiMessage = ({ text }) => {
  return (
    <div className="font-mono text-green-400 text-lg leading-relaxed min-h-[100px]">
      <Typewriter
        options={{
          strings: [text],      // 출력할 텍스트
          autoStart: true,      // 자동 시작
          delay: 40,            // 글자 찍히는 속도 (낮을수록 빠름)
          cursor: '█',          // 커서 모양
          loop: false,          // 반복 여부
        }}
      />
    </div>
  );
};

// 👇 이 줄이 없어서 에러가 난 겁니다! 꼭 있어야 해요.
export default AiMessage;