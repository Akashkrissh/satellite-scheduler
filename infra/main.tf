#######################################################
# Terraform Configuration for Azure Static Website
#######################################################

terraform {
  required_version = ">= 1.1.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}

#######################################################
# ✅ Provider Configuration
#######################################################

provider "azurerm" {
  features {}
}

#######################################################
# Resources
#######################################################

# Resource Group
resource "azurerm_resource_group" "rg" {
  name     = "rg-satellite"
  location = var.location
}

# Random string for unique resource names
resource "random_string" "suffix" {
  length  = 6
  upper   = false
  special = false
}

# Storage Account for Static Website
resource "azurerm_storage_account" "static" {
  name                     = lower(format("%s%s", var.storage_prefix, random_string.suffix.result))
  resource_group_name      = azurerm_resource_group.rg.name
  location                 = var.location
  account_tier             = "Standard"
  account_replication_type = "LRS"

  static_website {
    index_document     = "index.html"
    error_404_document = "index.html"
  }

  tags = {
    environment = "production"
    project     = "satellite-scheduler"
  }
}

#######################################################
# Outputs
#######################################################

output "storage_account_name" {
  description = "Azure Storage Account Name"
  value       = azurerm_storage_account.static.name
}

output "resource_group_name" {
  description = "Azure Resource Group Name"
  value       = azurerm_resource_group.rg.name
}

output "static_website_url" {
  description = "Static Website Endpoint"
  value       = azurerm_storage_account.static.primary_web_endpoint
}
