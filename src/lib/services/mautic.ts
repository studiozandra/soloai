/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, { type AxiosInstance } from 'axios';
import axiosRetry from 'axios-retry';
import { MAUTIC_BASEURL, MAUTIC_PASSWORD, MAUTIC_USERNAME, MYSQL_MAUTIC_DB } from '$env/static/private';
import type { MauticMail, MauticUserData, SimplifiedError } from './datamodel';
import mysqlClient from './mysql';

class mautic {
  private client: AxiosInstance;
  constructor() {
    const baseURL = MAUTIC_BASEURL;
    const username = MAUTIC_USERNAME;
    const password = MAUTIC_PASSWORD;
    const auth = Buffer.from(`${username}:${password}`).toString('base64');

    this.client = axios.create({
      baseURL,
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
    });
    
    // Configure axios-retry with exponential backoff
    axiosRetry(this.client, {
      retries: 3,
      retryDelay: axiosRetry.exponentialDelay,
      retryCondition: (error) => {
        return !error.response?.status || error.response?.status === 429 || error.response?.status >= 500; // Retry on 429 (rate limit) or 5xx errors
      },
    });
  }

  public async getUsers(limit = 10, start = 0) {
    try {
      const response = await this.client.get(`/contacts`, {
        params: { limit, start },
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async getUser(id: number) {
    try {
      const response = await this.client.get(`/contacts/${id}`);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async createUser(data: MauticUserData) {
    try {
      const response = await this.client.post('/contacts/new', data);
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async editUser(
    id: number,
    data: {
      [key: string]: any; // Allows dynamic fields such as firstname, lastname, email, etc.
      ipAddress?: string;
      lastActive?: string;
      owner?: number;
      overwriteWithBlank?: boolean;
    },
    createIfNotFound: boolean = false // Default to PATCH behavior
  ) {
    try {
      const method = createIfNotFound ? 'put' : 'patch'; // Use PUT to create if not found, PATCH to edit only
      const response = await this.client.request({
        method,
        url: `/contacts/${id}/edit`,
        data,
      });
      return response.data;
    } catch (error) {
      this.handleError(error);
    }
  }
  
  public async findUserByEmail(email: string) {
    try {
      const response = await this.client.get(`/contacts`, {
        params: { search: email },
      });
      if (response.data.total > 0) {
        const contactId = Object.keys(response.data.contacts)[0]; // Return the first contact found
        return response.data.contacts[contactId];
      }
      return null;
    } catch (error) {
      this.handleError(error);
    }
  }

  // Helper function to get or create a Mautic user
  public async getOrCreateMauticUser(contactData: MauticUserData) {
    try {
      let mauticUser = await this.findUserByEmail(contactData.email);
      if (mauticUser) {
        // Update existing Mautic user
        mauticUser = await this.editUser(mauticUser.id, contactData, true);
      } else if (contactData.mauticId) {
        // First check if the user with this mauticId is associated with the same or different email
        mauticUser = await this.getUser(contactData.mauticId);
        if (mauticUser?.contact?.fields?.all?.email && mauticUser.contact.fields.all.email !== contactData.email) {
          // Create new Mautic user
          mauticUser = await this.createUser(contactData);
        } else {
          // Update existing Mautic user
          mauticUser = await this.editUser(contactData.mauticId, contactData, true);
        }
      } else {
        // Create new Mautic user
        mauticUser = await this.createUser(contactData);
      }
      return mauticUser;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async getEmail(emailId: number) {
    try {
      const response = await this.client.get(`/emails/${emailId}`);
      return response.data.email;
    } catch (error) {
      this.handleError(error);
    }
  }

  public async createEmail(data: MauticMail) {
    try {
      const translatedParentId = data.translatedParentId;
      delete data.id; // Remove the ID field to create a new email
      data.revision = 0;
      data.sentCount = 0;
      data.translationChildren = [];
      data.variantChildren = [];
      data.variantParent = null;
      data.variantReadCount = 0;
      data.variantSentCount = 0;
      data.variantStartDate = null;
      const newEmail = await this.client.post('/emails/new', data);
      if (newEmail?.data?.email?.id && translatedParentId) {
        const mauticMySql = new mysqlClient(MYSQL_MAUTIC_DB);
        // Update the field translation_parent_id to emailId in the MySQL table emails where the id is newEmail.data.email.id
        await mauticMySql.associateTranslatedEmailToParent(newEmail.data.email.id, translatedParentId);
      }
      return newEmail.data.email;
    } catch (error) {
      this.handleError(error);
    }
  }

  public sendEmail(emailId: string, userId: number, tokens: { [key: string]: any }) {
    return this.client.post(`/emails/${emailId}/contact/${userId}/send`, { tokens })
    .then((response) => {
      return response?.data?.success;
    })
    .catch((error) => {
      this.handleError(error);
    });
  }

  public async addEmailToTranslationParent(translatedEmail: MauticMail, translationParentId: number) {
    // use the editEmail method to add the translated email to the translationParent array of ObjectIds
    const translationParent = await this.getEmail(translationParentId);
    translationParent.translationChildren.push(translatedEmail);
    return this.editEmail(translationParentId, {translationChildren: translationParent.translationChildren});
  }

  public async editEmail(emailId: number, data: Partial<MauticMail>) {
    try {
      const response = await this.client.request({
        method: 'patch',
        url: `/emails/${emailId}/edit`,
        data,
      });
      return response.data.email;
    } catch (error) {
      this.handleError(error);
    }
  }
  
  private handleError(error: any) {
    console.error('Mautic API error:', error);
    const simplifiedError: SimplifiedError ={
      code: error.code,
      status: error.response.status,
      message: error.message,
      errors: error.response?.data?.errors ?? []
    }
    if (simplifiedError?.errors[0]?.message) {
      simplifiedError.message = simplifiedError.errors[0].message;
    }
    throw simplifiedError;
  }
}

export default mautic;
