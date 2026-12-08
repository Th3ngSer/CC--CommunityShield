variable "name" { type = string }
variable "log_retention_days" {
  type    = number
  default = 14
}
variable "instance_id" {
  type     = string
  default  = null
  nullable = true
}
variable "alarm_topic_arn" {
  type     = string
  default  = null
  nullable = true
}
variable "tags" {
  type    = map(string)
  default = {}
}
