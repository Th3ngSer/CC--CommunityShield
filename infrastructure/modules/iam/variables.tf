variable "name" { type = string }
variable "bucket_arn" { type = string }
variable "topic_arn" { type = string }
variable "secret_arns" {
  type    = set(string)
  default = []
}
variable "log_group_arn" { type = string }
variable "repository_arns" { type = set(string) }
variable "github_repository" {
  type     = string
  default  = null
  nullable = true
}
variable "tags" {
  type    = map(string)
  default = {}
}
