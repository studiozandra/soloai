import type { Stock } from '$lib/datatypes';
import { json, type RequestHandler } from '@sveltejs/kit';
import * as cheerio from 'cheerio';

export const GET: RequestHandler = async () => {
    const sp500 = await scrapeSP500();
    return json(sp500);
};

async function scrapeSP500(): Promise<Stock[]> {
    const url = "https://www.slickcharts.com/sp500";
  
    try {
      // Fetch the page content
      const response = await fetch(url);
      const html = await response.text();
  
      // Parse the HTML using Cheerio
      const $ = cheerio.load(html);
  
      // Select the table rows
      const rows = $(".table tbody tr");
      const data: Stock[] = [];
  
      // Loop through rows and extract data
      rows.each((index, row) => {
        const cells = $(row).find("td");
        if (cells.length === 7) {
          const stock:Stock = {
            rank: $(cells[0]).text().trim(),
            company: $(cells[1]).text().trim(),
            symbol: $(cells[2]).text().trim().replaceAll(".", ""), // Replace dots with dashes
            weight: parseFloat($(cells[3]).text().replace("%", "").trim()), // Convert to number
            price: $(cells[4]).text().replace(/[\s\u00a0]+/g, "").trim(), // Remove extra spaces
            change: $(cells[5]).text().trim(),
            percentChange: $(cells[6]).text().trim(),
          }
          data.push(stock);
        }
      });
  
      return data;
    } catch (error) {
      console.error("Error scraping S&P 500 data:", error);
      throw error;
    }
  }