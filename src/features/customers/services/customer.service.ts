import { apiClient } from '@/lib/axios';
import { CUSTOMER_ENDPOINTS } from '@/features/customers/constants/customer.constants';
import type {
  AddCompanyAssociationPayload,
  CreateCustomerPayload,
  CustomerDetailPayload,
  CustomerListItem,
  CustomerServiceContract,
  EnrichedCompanyAssociation,
  UpdateCompanyAssociationPayload,
  UpdateCustomerPayload,
} from '@/features/customers/types/customer.types';

export const realCustomerService: CustomerServiceContract = {
  async getCustomers(): Promise<CustomerListItem[]> {
    const { data } = await apiClient.get<
      CustomerListItem[] | { customers?: CustomerListItem[] }
    >(CUSTOMER_ENDPOINTS.base);
    if (Array.isArray(data)) return data;
    return Array.isArray(data?.customers) ? data.customers : [];
  },

  async getCustomerById(customerId: string): Promise<CustomerDetailPayload> {
    const { data } = await apiClient.get<CustomerDetailPayload>(
      CUSTOMER_ENDPOINTS.byId(customerId)
    );
    return data;
  },

  async createCustomer(payload: CreateCustomerPayload): Promise<CustomerDetailPayload> {
    const { data } = await apiClient.post<CustomerDetailPayload>(
      CUSTOMER_ENDPOINTS.base,
      payload
    );
    return data;
  },

  async updateCustomer(
    customerId: string,
    payload: UpdateCustomerPayload
  ): Promise<CustomerDetailPayload> {
    const { data } = await apiClient.put<CustomerDetailPayload>(
      CUSTOMER_ENDPOINTS.byId(customerId),
      payload
    );
    return data;
  },

  async addCompanyAssociation(
    payload: AddCompanyAssociationPayload
  ): Promise<EnrichedCompanyAssociation> {
    const { data } = await apiClient.post<EnrichedCompanyAssociation>(
      CUSTOMER_ENDPOINTS.associations(payload.customerId),
      payload
    );
    return data;
  },

  async updateCompanyAssociation(
    payload: UpdateCompanyAssociationPayload
  ): Promise<EnrichedCompanyAssociation> {
    const { data } = await apiClient.patch<EnrichedCompanyAssociation>(
      CUSTOMER_ENDPOINTS.associationById(payload.associationId),
      payload
    );
    return data;
  },

  async removeCompanyAssociation(associationId: string): Promise<void> {
    await apiClient.delete(CUSTOMER_ENDPOINTS.associationById(associationId));
  },
};