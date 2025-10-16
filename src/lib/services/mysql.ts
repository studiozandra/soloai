import { MYSQL_HOST, MYSQL_PASSWORD, MYSQL_USER } from "$env/static/private";
import mysql from "mysql2/promise";

class mysqlClient {
  private db;
  private connection: mysql.Connection | undefined;

  constructor(db: string) {
    this.db = db;
  }

  public async initialize() {
    const options: mysql.ConnectionOptions = {
      host: MYSQL_HOST,
      user: MYSQL_USER,
      password: MYSQL_PASSWORD,
      database: this.db,
    };
    return mysql.createConnection(options);
  }

  public async associateTranslatedEmailToParent(emailId: number, translatedEmailId: number) {
    try {
      if (!this.connection) {
        this.connection = await this.initialize();
      }
      await this.connection.query(
        `UPDATE emails SET translation_parent_id = ? WHERE id = ?`,
        [translatedEmailId, emailId]
      );
    } catch (error) {
      this.handleError(error);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private handleError(error: any) {
    console.error(error);
    throw new Error(error);
  }
}

export default mysqlClient;

