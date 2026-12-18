import { RowDataPacket } from "mysql2/promise";
import { query } from "@/utils/model/db";
import { TableData, SearchParams } from "@/utils/type";

const isEmpty = ( obj: object ): boolean => Object.keys( obj ).length === 0,

      DEFAULT_SEARCH_PARAMS = {
        pageSize: 10,
        current: 1
      },

      toPositiveInt = ( value: number, fallback: number ): number =>
        Number.isSafeInteger( value ) && value > 0 ? value : fallback;



export default class AbstractModel {

  query: typeof query;

  table: string | null = null;

  // Columns allowed in ORDER BY and WHERE. Identifiers can't be bound as parameters
  columns: string[] = [];

  constructor( connector: { query: typeof query } ) {
    this.query = connector.query;
  }

  async remove( id: number ) {
    await this.query( `DELETE FROM \`${ this.table }\` WHERE id = ? LIMIT 1`, [ id ] );
  }

  async find( id: number ){
    const res: RowDataPacket[] = await this.query( `SELECT * FROM \`${ this.table }\` WHERE id = ? LIMIT 1`, [ id ] );
    return Array.isArray( res ) ? res.shift() : null;
  }

  async findAll( rawParams: SearchParams = DEFAULT_SEARCH_PARAMS ): Promise<TableData> {  
    const params = { ...DEFAULT_SEARCH_PARAMS, ...rawParams },
          orderLimit = this.buildOrderLimitQuery( params ),
          filters = rawParams.filter ? JSON.parse( rawParams.filter ) : {},
          // As strings, because MySQL casts the column when it's compared to a number (name = 0 matches "foo")
          filterValues = Object.values( filters ).map( String );

    const info: RowDataPacket[] = typeof( filters ) !== "object" || isEmpty( filters )
            ? await this.query( `SELECT COUNT(*) as total FROM \`${ this.table }\`` )
            : await this.query( `SELECT COUNT(*) as total FROM \`${ this.table }\` WHERE ${ this.filtersToSql( filters ) }`, filterValues ),

          rows: RowDataPacket[] = typeof( filters ) !== "object" || isEmpty( filters )
            ? await this.query( `SELECT * FROM \`${ this.table }\` ${ orderLimit }` )
            : await this.query( `SELECT * FROM \`${ this.table }\` WHERE ${ this.filtersToSql( filters ) } ${ orderLimit }`, filterValues );
    
    return {
      total: 0 in info ? info[ 0 ].total : 0,
      rows: rows.map( row => ({ ...row, key:  row.id }) )
    };
  }

  buildOrderLimitQuery( params: SearchParams ) {
    const chunks: string[] = [];

    chunks.push( params.sortField && this.columns.includes( params.sortField )
        ? ` ORDER by \`${ params.sortField }\` ${ params.sortOrder === "DESC" ? "DESC" : "ASC" }`
          // id breaks ties, otherwise rows with the same value can move between pages
          + ( params.sortField === "id" ? "" : ", `id` DESC" )
        : ` ORDER by \`id\` DESC` );

    if ( params.current !== undefined && params.pageSize !== undefined ) {
      const current = toPositiveInt( params.current, DEFAULT_SEARCH_PARAMS.current ),
            pageSize = toPositiveInt( params.pageSize, DEFAULT_SEARCH_PARAMS.pageSize ),
            // Above the safe range numbers are printed as 1e+21, which is not valid in LIMIT
            offset = Math.min( ( current - 1 ) * pageSize, Number.MAX_SAFE_INTEGER );
      chunks.push( ` LIMIT ${ offset }, ${ pageSize }` );
    }
    return chunks.join( " " );
  }

  filtersToSql( filters: Record<string, string> ) {
    return Object.keys( filters ).reduce( ( carry: string[], key: string ) => {
      if ( !this.columns.includes( key ) ) {
        throw new Error( `Unknown filter column: ${ key }` );
      }
      carry.push( `\`${ key }\` = ?` );
      return carry;
    }, [] ).join( " AND " );
  }

}
