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