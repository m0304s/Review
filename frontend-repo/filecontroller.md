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