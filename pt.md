POST
/api/interview/pt/generateQuestions


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "ptUuid": "string"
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

POST
/api/interview/pt/generateProblem


Parameters
Try it out
No parameters

Request body

application/json
Example Value
Schema
{
  "ptUuid": "string"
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
    "processingTimeMs": 0
  }
}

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
        "segment": [
          {
            "start": 0,
            "end": 0,
            "text": "string",
            "intent": "string"
          }
        ],
        "expression": [
          {
            "second": 0,
            "expression": "string"
          }
        ]
      }
    ]
  }
}

GET
/api/feedback/{answerAttemptId}


Parameters
Try it out
Name	Description
answerAttemptId *
string
(path)
answerAttemptId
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