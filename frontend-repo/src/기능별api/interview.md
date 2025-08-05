openvidu-webhook-controller


POST
/openvidu-webhook


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{}
Responses
Code	Description	Links
200	
OK

No links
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

Media type

*/*
Controls Accept header.
Example Value
Schema
{
  "id": "string",
  "sessionId": "string",
  "status": "string",
  "duration": 0,
  "url": "string"
}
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
  "sessionId": "string"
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
  "id": "string",
  "sessionId": "string",
  "status": "string",
  "duration": 0,
  "url": "string"
}
No links
answer-attempt-controller


POST
/api/questions/{questionUuid}/attempts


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
    "sessionId": "string"
  }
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