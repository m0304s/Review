CREATE TABLE `USERS` (
	`user_uuid`	varchar(36)	NOT NULL,
	`username`	varchar(10)	NOT NULL,
	`email`	varchar(255)	NOT NULL,
	`created_at`	datetime	NOT NULL,
	`updated_at`	datetime	NOT NULL
);

CREATE TABLE `INTERVIEWS` (
	`interview_uuid`	varchar(36)	NOT NULL,
	`interview_sets_uuid`	varchar(36)	NOT NULL,
	`interview_type`	ENUM('TENACITY', 'JOB', 'PT')	NOT NULL	DEFAULT ENUM(인성/직무/PT),
	`created_at`	datetime	NOT NULL,
	`finished_at`	datetime	NOT NULL
);

CREATE TABLE `INTERVIEW_SETS` (
	`interview_sets_uuid`	varchar(36)	NOT NULL,
	`resume_uuid`	varchar(36)	NOT NULL,
	`recruit_uuid`	varchar(36)	NOT NULL,
	`portfolio_uuid`	varchar(36)	NULL,
	`script_file_uuid`	varchar(36)	NULL
);

CREATE TABLE `PT_INTERVIEWS` (
	`pt_uuid`	varchar(36)	NOT NULL,
	`title`	varchar(50)	NOT NULL,
	`situation`	varchar(255)	NOT NULL,
	`whiteboard`	text	NOT NULL,
	`interview_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `RESUME` (
	`resume_uuid`	varchar(36)	NOT NULL,
	`enterprise_name`	varchar(100)	NOT NULL,
	`position`	varchar(50)	NOT NULL,
	`resume_name`	varchar(50)	NOT NULL,
	`resume_url`	varchar(255)	NOT NULL,
	`resume_uploaded_at`	datetime	NOT NULL,
	`user_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `PORTFOLIO` (
	`portfolio_uuid`	varchar(36)	NOT NULL,
	`enterprise_name`	varchar(100)	NOT NULL,
	`position`	varchar(50)	NOT NULL,
	`portfolio_name`	varchar(50)	NOT NULL,
	`portfolio_url`	varchar(255)	NOT NULL,
	`portfolio_uploaded_at`	datetime	NOT NULL,
	`user_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `feedback` (
	`feedback_uuid`	varchar(36)	NOT NULL,
	`question_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `ENTERPRISE` (
	`enterprise_uuid`	varchar(36)	NOT NULL,
	`enterprise_name`	varchar(100)	NOT NULL,
	`business_report`	TEXT	NULL,
	`stock_code`	varchar(6)	NULL
);

CREATE TABLE `SOCIAL` (
	`social_uuid`	varchar(36)	NOT NULL,
	`provider`	ENUM('GOOGLE')	NULL	DEFAULT 'GOOGLE',
	`user_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `EMAIL_VERIFICATION` (
	`verification_uuid`	VARCHAR(36)	NOT NULL,
	`email`	VARCHAR(255)	NOT NULL,
	`code`	VARCHAR(6)	NOT NULL,
	`is_verified`	BOOLEAN	NOT NULL	DEFAULT FALSE,
	`expires_at`	DATETIME	NOT NULL,
	`created_at`	DATETIME	NOT NULL
);

CREATE TABLE `RECRUIT` (
	`recruit_uuid`	varchar(36)	NOT NULL,
	`category_main`	VARCHAR(30)	NOT NULL,
	`category_sub`	VARCHAR(50)	NOT NULL,
	`position`	VARCHAR(50)	NOT NULL,
	`task`	VARCHAR(200)	NOT NULL,
	`enterprise_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `SCRIPT_FILE` (
	`script_file_uuid`	varchar(36)	NOT NULL,
	`enterprise_name`	varchar(100)	NOT NULL,
	`position`	varchar(50)	NOT NULL,
	`script_url`	varchar(255)	NOT NULL,
	`script_uploaded_at`	datetime	NOT NULL,
	`user_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `LOCAL` (
	`local_uuid`	varchar(36)	NOT NULL,
	`id`	varchar(20)	NOT NULL,
	`password`	varchar(255)	NOT NULL,
	`user_uuid`	varchar(36)	NOT NULL
);

CREATE TABLE `ANSWER_ATTEMPTS` (
	`answer_attempt_uuid`	varchar(36)	NOT NULL,
	`question_uuid`	varchar(36)	NOT NULL,
	`attempt_number`	int	NOT NULL	DEFAULT 1,
	`video_url`	varchar(255)	NOT NULL,
	`elapsed_time`	float	NOT NULL
);

CREATE TABLE `QUESTIONS` (
	`question_uuid`	varchar(36)	NOT NULL,
	`parent_uuid`	varchar(36)	NULL,
	`question_number`	int	NOT NULL,
	`question`	text	NOT NULL,
	`purpose`	varchar(100)	NOT NULL,
	`suggested_answer`	text	NOT NULL,
	`user_uuid`	varchar(36)	NOT NULL,
	`interview_uuid`	varchar(36)	NOT NULL
);

ALTER TABLE `USERS` ADD CONSTRAINT `PK_USERS` PRIMARY KEY (
	`user_uuid`
);

ALTER TABLE `INTERVIEWS` ADD CONSTRAINT `PK_INTERVIEWS` PRIMARY KEY (
	`interview_uuid`
);

ALTER TABLE `INTERVIEW_SETS` ADD CONSTRAINT `PK_INTERVIEW_SETS` PRIMARY KEY (
	`interview_sets_uuid`
);

ALTER TABLE `PT_INTERVIEWS` ADD CONSTRAINT `PK_PT_INTERVIEWS` PRIMARY KEY (
	`pt_uuid`
);

ALTER TABLE `RESUME` ADD CONSTRAINT `PK_RESUME` PRIMARY KEY (
	`resume_uuid`
);

ALTER TABLE `PORTFOLIO` ADD CONSTRAINT `PK_PORTFOLIO` PRIMARY KEY (
	`portfolio_uuid`
);

ALTER TABLE `feedback` ADD CONSTRAINT `PK_FEEDBACK` PRIMARY KEY (
	`feedback_uuid`
);

ALTER TABLE `ENTERPRISE` ADD CONSTRAINT `PK_ENTERPRISE` PRIMARY KEY (
	`enterprise_uuid`
);

ALTER TABLE `SOCIAL` ADD CONSTRAINT `PK_SOCIAL` PRIMARY KEY (
	`social_uuid`
);

ALTER TABLE `EMAIL_VERIFICATION` ADD CONSTRAINT `PK_EMAIL_VERIFICATION` PRIMARY KEY (
	`verification_uuid`
);

ALTER TABLE `RECRUIT` ADD CONSTRAINT `PK_RECRUIT` PRIMARY KEY (
	`recruit_uuid`
);

ALTER TABLE `SCRIPT_FILE` ADD CONSTRAINT `PK_SCRIPT_FILE` PRIMARY KEY (
	`script_file_uuid`
);

ALTER TABLE `LOCAL` ADD CONSTRAINT `PK_LOCAL` PRIMARY KEY (
	`local_uuid`
);

ALTER TABLE `ANSWER_ATTEMPTS` ADD CONSTRAINT `PK_ANSWER_ATTEMPTS` PRIMARY KEY (
	`answer_attempt_uuid`
);

ALTER TABLE `QUESTIONS` ADD CONSTRAINT `PK_QUESTIONS` PRIMARY KEY (
	`question_uuid`
);

