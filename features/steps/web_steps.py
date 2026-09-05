######################################################################
# Copyright 2016, 2020 IBM Corp. All Rights Reserved.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.
######################################################################

from behave import given, when, then
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC


# ------------------------------------------------------------
# Helper function
# ------------------------------------------------------------

def get_field_id(field):
    """
    Convert the field name used in the feature file into
    the actual HTML element id.

    Feature file:
        Name
        Description
        Available
        Category
        Price
        Id

    HTML:
        product_name
        product_description
        product_available
        product_category
        product_price
        product_id
    """

    field_map = {
        "id": "product_id",
        "name": "product_name",
        "description": "product_description",
        "available": "product_available",
        "category": "product_category",
        "price": "product_price",
    }

    key = field.strip().lower()

    if key not in field_map:
        raise AssertionError(
            'Unknown field "{}". Expected one of: Id, Name, '
            'Description, Available, Category, Price'.format(field)
        )

    return field_map[key]


def get_element(context, field):
    """
    Find the product form element using its real HTML id.
    Uses a short explicit wait instead of Selenium's long
    implicit timeout.
    """

    element_id = get_field_id(field)

    return WebDriverWait(
        context.driver,
        5
    ).until(
        EC.presence_of_element_located(
            (By.ID, element_id)
        )
    )


# ------------------------------------------------------------
# Home Page
# ------------------------------------------------------------

@when('I visit the "Home Page"')
def step_impl(context):
    context.driver.get(context.base_url)


@then('I should see "{text}" in the title')
def step_impl(context, text):
    assert text in context.driver.title


@then('I should not see "{text}"')
def step_impl(context, text):
    assert text not in context.driver.page_source


# ------------------------------------------------------------
# Set field
# ------------------------------------------------------------

@when('I set the "{field}" to "{value}"')
def step_impl(context, field, value):

    element = get_element(context, field)

    element.clear()
    element.send_keys(value)


# ------------------------------------------------------------
# Select dropdown
# ------------------------------------------------------------

@when('I select "{value}" in the "{field}" dropdown')
def step_impl(context, value, field):

    element = get_element(context, field)

    options = element.find_elements(By.TAG_NAME, "option")

    for option in options:

        if option.text.strip().lower() == value.strip().lower():
            option.click()
            return

    raise AssertionError(
        'Could not find option "{}" in "{}" dropdown'.format(
            value,
            field
        )
    )


# ------------------------------------------------------------
# Empty field checks
# ------------------------------------------------------------

@then('the "{field}" field should be empty')
def step_impl(context, field):

    element = get_element(context, field)

    assert element.get_attribute("value") == ""


# ------------------------------------------------------------
# Copy field
# ------------------------------------------------------------

@when('I copy the "{field}" field')
def step_impl(context, field):

    element = get_element(context, field)

    context.clipboard = element.get_attribute("value")


# ------------------------------------------------------------
# Paste field
# ------------------------------------------------------------

@when('I paste the "{field}" field')
def step_impl(context, field):

    element = get_element(context, field)

    element.clear()
    element.send_keys(context.clipboard)


# ------------------------------------------------------------
# Verify text in field
# ------------------------------------------------------------

@then('I should see "{text}" in the "{field}" field')
def step_impl(context, text, field):

    element = get_element(context, field)

    actual_value = element.get_attribute("value")

    assert text == actual_value, (
        'Expected "{}" in "{}" field but found "{}"'.format(
            text,
            field,
            actual_value
        )
    )


# ------------------------------------------------------------
# Verify selected dropdown value
# ------------------------------------------------------------

@then('I should see "{text}" in the "{field}" dropdown')
def step_impl(context, text, field):

    element = get_element(context, field)

    selected = element.find_element(
        By.CSS_SELECTOR,
        "option:checked"
    )

    actual_value = selected.text.strip()

    assert text.lower() == actual_value.lower(), (
        'Expected "{}" in "{}" dropdown but found "{}"'.format(
            text,
            field,
            actual_value
        )
    )


# ============================================================
# EXERCISE 6 - REMAINING STEP DEFINITIONS
# ============================================================


# ------------------------------------------------------------
# Press button
# ------------------------------------------------------------

@when('I press the "{button}" button')
def step_impl(context, button):

    button_id = button.strip().lower() + "-btn"

    element = WebDriverWait(
        context.driver,
        5
    ).until(
        EC.element_to_be_clickable(
            (By.ID, button_id)
        )
    )

    element.click()


# ------------------------------------------------------------
# Results should contain text
# ------------------------------------------------------------

@then('I should see "{name}" in the results')
def step_impl(context, name):

    WebDriverWait(
        context.driver,
        context.wait_seconds
    ).until(
        EC.text_to_be_present_in_element(
            (By.ID, "search_results"),
            name
        )
    )

    results = context.driver.find_element(
        By.ID,
        "search_results"
    )

    assert name in results.text


# ------------------------------------------------------------
# Results should NOT contain text
# ------------------------------------------------------------

@then('I should not see "{name}" in the results')
def step_impl(context, name):

    results = WebDriverWait(
        context.driver,
        context.wait_seconds
    ).until(
        EC.presence_of_element_located(
            (By.ID, "search_results")
        )
    )

    assert name not in results.text


# ------------------------------------------------------------
# Flash message
# ------------------------------------------------------------

@then('I should see the message "{message}"')
def step_impl(context, message):

    WebDriverWait(
        context.driver,
        context.wait_seconds
    ).until(
        EC.text_to_be_present_in_element(
            (By.ID, "flash_message"),
            message
        )
    )

    flash = context.driver.find_element(
        By.ID,
        "flash_message"
    )

    assert message in flash.text


# ------------------------------------------------------------
# Change field
# ------------------------------------------------------------

@when('I change "{field}" to "{value}"')
def step_impl(context, field, value):

    element = get_element(context, field)

    element.clear()
    element.send_keys(value)