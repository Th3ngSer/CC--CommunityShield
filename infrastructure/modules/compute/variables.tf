variable "name" { type = string }
variable "vpc_id" { type = string }
variable "public_subnet_ids" { type = list(string) }
variable "alb_sg_id" { type = string }
variable "app_sg_id" { type = string }
variable "instance_profile_name" { type = string }
variable "ami_id" { type = string }
variable "instance_type" {
  type    = string
  default = "t4g.small"
}
variable "certificate_arn" { type = string }
variable "log_group_name" { type = string }
variable "tags" {
  type    = map(string)
  default = {}
}
