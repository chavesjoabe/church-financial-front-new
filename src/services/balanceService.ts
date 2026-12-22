import { Balance, DashboardData } from '../types';
import { API_BASE_URL } from '../config/api';
import { apiFetch } from './apiFetch';

export class BalanceService {
  public static getToken(): string {
    return sessionStorage.getItem("token") || '';
  }

  public static async getAll(): Promise<Balance[]> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/all`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar lançamentos');
    }

    return response.json();
  }

  public static async getAllByDate(startDate: string, endDate: string): Promise<Balance[]> {
    const convertedStartDate = new Date(startDate).toISOString();
    const convertedEndDate = new Date(endDate).toISOString();

    const response = await apiFetch(
      `${API_BASE_URL}/api/balance/all/date?startDate=${convertedStartDate}&endDate=${convertedEndDate}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: this.getToken(),
        },
      }
    );

    if (!response.ok) {
      throw new Error('Erro ao buscar lançamentos por data');
    }

    return response.json();
  }

  public static async create(balance: Omit<Balance, 'id' | 'createdAt'>, receipt?: File | null): Promise<Balance> {
    if (receipt) {
      return this.createWithReceipt(balance, receipt);
    }

    const response = await apiFetch(`${API_BASE_URL}/api/balance/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
      body: JSON.stringify(balance),
    });

    if (!response.ok) {
      throw new Error('Erro ao criar lançamento');
    }

    return response.json();
  }

  private static async createWithReceipt(
    balance: Omit<Balance, 'id' | 'createdAt'>,
    receipt: File
  ): Promise<Balance> {
    const formData = new FormData();
    formData.append('balance', new Blob([JSON.stringify(balance)], { type: 'application/json' }));
    formData.append('receipt', receipt);

    const response = await apiFetch(`${API_BASE_URL}/api/balance/create`, {
      method: 'POST',
      headers: {
        Authorization: this.getToken(),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Erro ao criar lançamento');
    }

    return response.json();
  }

  public static async getReceipt(id: string): Promise<Blob> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/${id}/receipt`, {
      headers: {
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar comprovante');
    }

    return response.blob();
  }

  public static async update(id: string, balance: Partial<Balance>): Promise<Balance> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/update/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
      body: JSON.stringify(balance),
    });

    if (!response.ok) {
      throw new Error('Erro ao atualizar lançamento');
    }

    return response.json();
  }

  public static async delete(id: string): Promise<void> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/delete/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao deletar lançamento');
    }
  }

  public static async getOfxImportPendingBalances(): Promise<Balance[]> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/all/pending/import`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar lançamentos pendentes');
    }

    return response.json();
  }

  public static async getPending(): Promise<Balance[]> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/pending`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao buscar lançamentos pendentes');
    }

    return response.json();

  }

  public static async approve(balanceId: string): Promise<Balance> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/approve/${balanceId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao aprovar lançamento');
    }

    return response.json();
  }

  public static async reject(balanceId: string): Promise<Balance> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/reject/${balanceId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao rejeitar lançamento');
    }

    return response.json();
  }

  public static async extractReport<T>(
    startDate: string,
    endDate: string,
    reportType: 'accounting' | 'outgoing'
  ): Promise<T> {
    const convertedStartDate = new Date(this.formatDate(startDate)).toISOString();
    const convertedEndDate = new Date(this.formatDate(endDate)).toISOString();

    const response = await apiFetch(
      `${API_BASE_URL}/api/balance/report/${reportType}?startDate=${convertedStartDate}&endDate=${convertedEndDate}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: this.getToken(),
        },
      }
    );

    if (!response.ok) {
      throw new Error('Erro ao extrair relatório');
    }

    return response.json();
  }

  public static formatDate(stringDate: string) {
    const date = new Date(stringDate);
    const formatedDate = date.setHours(date.getHours() - 3);


    const result = new Date(formatedDate).toLocaleDateString('en-US');
    console.log(result);
    return result
  }


  public static async createBalanceByOfxFile(file: File): Promise<void> {

    const formData = new FormData();
    formData.append('file', file);

    const response = await apiFetch(`${API_BASE_URL}/api/balance/create/ofx`, {
      method: 'POST',
      headers: {
        Authorization: BalanceService.getToken(),
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Erro ao processar arquivo OFX');
    }
  }

  public static async approveOrRejectMassive(toApproveIds: String[], requestType: "approve" | "reject"): Promise<void> {

    const response = await apiFetch(`${API_BASE_URL}/api/balance/${requestType}/massive`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: BalanceService.getToken(),
      },
      body: JSON.stringify(toApproveIds),
    });

    if (!response.ok) {
      throw new Error('Erro ao processar arquivo OFX');
    }
  }

  public static async updateIncomingTypeMassive(ids: string[], incomingType: 'OFICIAL' | 'NON_OFICIAL'): Promise<void> {
    const response = await apiFetch(`${API_BASE_URL}/api/balance/incoming-type/massive?incomingType=${incomingType}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: BalanceService.getToken(),
      },
      body: JSON.stringify(ids),
    });

    if (!response.ok) {
      throw new Error(`Erro ao atualizar lançamentos como ${incomingType === 'OFICIAL' ? 'Oficial' : 'Não Oficial'}`);
    }
  }

  public static async getDashboardData(): Promise<DashboardData> {

    const response = await apiFetch(`${API_BASE_URL}/api/balance/dashboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: BalanceService.getToken(),
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao processar arquivo OFX');
    }

    const result = await response.json();

    return result;
  }
}
