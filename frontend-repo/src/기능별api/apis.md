user-controller

openvidu-webhook-controller

recording-controller


POST
/api/recordings/stop


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "recordingId": "string"
}
Responses
Code	Description	Links
200	
OK

No links

POST
/api/recordings/start


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "interviewId": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "sessionId": "string",
  "recordingId": "string"
}
No links
interview-controller


POST
/api/interview/start


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "recruitUuid": "string",
  "resumeUuid": "string",
  "portfolioUuid": "string",
  "scriptFileUuid": "string",
  "interviewType": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "interviewUuid": "string",
    "questionUuid": "string",
    "title": "string",
    "situation": "string"
  }
}
No links

POST
/api/interview/generateQuestions


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "interviewUuid": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{}
No links

GET
/api/interview/pt/retry/{interviewUuid}


Parameters
Try it out
Name	Description
interviewUuid *
string
(path)
interviewUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "interviewSetUuid": "string",
    "ptInterview": [
      {
        "id": "string",
        "title": "string",
        "situation": "string",
        "attemptNumber": 0
      }
    ],
    "questions": [
      {
        "id": "string",
        "question": "string",
        "intent": "string",
        "rationale": "string",
        "attemptNumber": 0
      }
    ],
    "processingTimeMs": 0
  }
}
No links

GET
/api/interview/competency/retry/{questionUuid}


Parameters
Try it out
Name	Description
questionUuid *
string
(path)
questionUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "interviewSetUuid": "string",
    "questions": [
      {
        "id": "string",
        "question": "string",
        "intent": "string",
        "rationale": "string",
        "attemptNumber": 0,
        "followUps": [
          {
            "id": "string",
            "question": "string",
            "intent": "string",
            "rationale": "string",
            "attemptNumber": 0
          }
        ]
      }
    ],
    "processingTimeMs": 0
  }
}
No links
file-controller


GET
/api/files


Parameters
Try it out
No parameters

Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": [
    {
      "fileUuid": "string",
      "fileType": "string",
      "company": "string",
      "job": "string",
      "fileUrl": "string",
      "uploadedAt": "string"
    }
  ]
}
No links

POST
/api/files
파일 업로드


PDF 형식의 이력서 및 포트폴리오 파일을 업로드합니다. 이력서는 필수입니다.

Parameters
Try it out
Name	Description
req *
object
(query)
{
  "enterpriseName": "string",
  "position": "string",
  "file": [
    "string"
  ],
  "fileType": [
    "string"
  ]
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": [
    {
      "fileUuid": "string",
      "fileUrl": "string",
      "uploadedAt": "string",
      "fileType": "string"
    }
  ]
}
No links

GET
/api/files/script/{scriptUuid}


Parameters
Try it out
Name	Description
scriptUuid *
string
(path)
scriptUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "scriptUrl": "string"
  }
}
No links

GET
/api/files/resume/{resumeUuid}


Parameters
Try it out
Name	Description
resumeUuid *
string
(path)
resumeUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "resumeUrl": "string"
  }
}
No links

GET
/api/files/portfolio/{portfolioUuid}


Parameters
Try it out
Name	Description
portfolioUuid *
string
(path)
portfolioUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "portfolioUrl": "string"
  }
}
No links

DELETE
/api/files/{fileUuid}


Parameters
Try it out
Name	Description
fileUuid *
string
(path)
fileUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
No links
feedback-controller


POST
/api/feedback/pt


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "ptAnswerAttemptUuid": "string",
  "answerAttempts": [
    {
      "answerAttemptUuid": "string",
      "attemptNumber": 0
    }
  ],
  "attemptNumber": 0
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "interviewUuid": "string",
    "ptTitle": "string",
    "ptSituation": "string",
    "presentationFeedbacks": [
      {
        "ptAnswerAttemptUuid": "string",
        "attemptNumber": 0,
        "feedbackUuid": "string",
        "transcript": "string",
        "segment": "string",
        "expression": "string"
      }
    ],
    "questionFeedbacks": [
      {
        "questionUuid": "string",
        "question": "string",
        "intent": "string",
        "feedback": {
          "feedbackUuid": "string",
          "transcript": "string",
          "segment": "string",
          "expression": "string"
        }
      }
    ]
  }
}
No links
auth-controller


POST
/api/auth/refresh


Parameters
Try it out
No parameters

Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "accessToken": "string"
  }
}
No links

POST
/api/auth/password/verify


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "email": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "email": "string",
    "sentAt": "2025-08-06T05:02:50.658Z"
  }
}
No links

POST
/api/auth/password/reset


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "email": "string",
  "newPassword": "string",
  "confirmPassword": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
No links

POST
/api/auth/password/code


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "email": "string",
  "code": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "email": "string",
    "verified": true
  }
}
No links

POST
/api/auth/logout


Parameters
Try it out
No parameters

Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
No links

POST
/api/auth/login


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "id": "string",
  "password": "string"
}
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "id": "string",
    "username": "string",
    "accessToken": "string",
    "loginType": "LOCAL"
  }
}
No links
interview-history-controller


GET
/api/interview/history


Parameters
Try it out
No parameters

Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "totalCount": 0,
    "thisMonthCount": 0,
    "interviews": [
      {
        "interviewUuid": "string",
        "createdAt": "2025-08-06T05:02:50.662Z",
        "finishedAt": "2025-08-06T05:02:50.662Z",
        "enterpriseName": "string",
        "position": "string",
        "questionCount": 0,
        "files": [
          {
            "fileUuid": "string",
            "fileType": "SCRIPT",
            "fileUrl": "string"
          }
        ],
        "interviewType": "TENACITY"
      }
    ]
  }
}
No links

GET
/api/interview/history/pt/{interviewUuid}


Parameters
Try it out
Name	Description
interviewUuid *
string
(path)
interviewUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "title": "string",
    "situation": "string",
    "enterpriseName": "string",
    "position": "string",
    "interviewType": "TENACITY",
    "createdAt": "2025-08-06T05:02:50.663Z",
    "time": "string",
    "questionCount": 0,
    "retry": [
      {
        "videoURL": "string",
        "purpose": "string",
        "suggestedAnswer": "string",
        "feedback": "string",
        "improvementSuggestions": "string",
        "expressions": [
          "string"
        ],
        "transcript": "string",
        "segments": [
          {
            "start": 0,
            "end": 0,
            "text": "string",
            "intent": "string"
          }
        ]
      }
    ],
    "questions": [
      {
        "questionNumber": 0,
        "question": "string",
        "retry": [
          {
            "videoURL": "string",
            "purpose": "string",
            "suggestedAnswer": "string",
            "feedback": "string",
            "improvementSuggestions": "string",
            "expressions": [
              "string"
            ],
            "transcript": "string",
            "segments": [
              {
                "start": 0,
                "end": 0,
                "text": "string",
                "intent": "string"
              }
            ]
          }
        ]
      }
    ]
  }
}
No links

GET
/api/interview/history/competency/{interviewUuid}


Parameters
Try it out
Name	Description
interviewUuid *
string
(path)
interviewUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {
    "interviewUuid": "string",
    "enterpriseName": "string",
    "position": "string",
    "interviewType": "string",
    "createdAt": "string",
    "time": "string",
    "questions": [
      {
        "questionNumber": 0,
        "question": "string",
        "retry": [
          {
            "videoURL": "string",
            "purpose": "string",
            "suggestedAnswer": "string",
            "feedback": "string",
            "improvementSuggestions": "string",
            "expressions": [
              "string"
            ],
            "transcript": "string",
            "segments": [
              {
                "start": 0,
                "end": 0,
                "text": "string",
                "intent": "string"
              }
            ]
          }
        ]
      }
    ]
  }
}
No links

DELETE
/api/interview/history/{interviewUuid}


Parameters
Try it out
Name	Description
interviewUuid *
string
(path)
interviewUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
No links
enterprise-controller


GET
/api/company


Parameters
Try it out
No parameters

Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
No links

GET
/api/company/job/{enterpriseUuid}


Parameters
Try it out
Name	Description
enterpriseUuid *
string
(path)
enterpriseUuid
Responses
Code	Description	Links
200	
OK

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "status": 0,
  "message": "string",
  "result": {}
}
